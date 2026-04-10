import mongoose from "mongoose";
import dotenv from "dotenv";
import axios from "axios";
import PostSchedule from "./src/models/PostSchedule.js";
import Post from "./src/models/Post.js";
import SocialAccount from "./src/models/SocialAccount.js";

dotenv.config({ path: ".env.local" });

await mongoose.connect(process.env.MONGODB_URI);
console.log("✅ Scheduler connected to MongoDB");
let isRunning = false;
const INTER_POST_DELAY_MS = 90 * 1000;

// 🔹 Utility Functions
function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

const getIntervalDays = (frequency) => {
  switch (frequency) {
    case "every_2_days":
      return 2;
    case "every_3_days":
      return 3;
    case "weekly":
      return 7;
    default:
      return 1;
  }
};

// 🔹 Function to safely post to n8n with retry support
async function postToWebhook(url, payload, retries = 2) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      await axios.post(url, payload);
      return true;
    } catch (err) {
      console.error(
        `⚠️ [Attempt ${attempt}] Failed to post to ${url}:`,
        err.message,
      );
      if (attempt === retries) return false;
      await new Promise((res) => setTimeout(res, 2000)); // wait 2s before retry
    }
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// 🔹 Main Scheduler Loop
async function runScheduler() {
  if (isRunning) {
    console.log("⏭️ Scheduler tick skipped (previous run still in progress)");
    return;
  }

  isRunning = true;

  try {
    const now = new Date();
    const schedules = await PostSchedule.find({
      status: "active",
      nextRun: { $lte: now },
    });

    if (schedules.length === 0) {
      console.log("⏳ No active schedules to run right now.");
      return;
    }

    for (const s of schedules) {
      console.log(`🚀 Running schedule for ${s.platform} (${s._id})`);

      let sentThisRun = 0;
      let runFailed = false;
      let runMessage = "";
      let lastPostedPostId = null;

      while (
        sentThisRun < s.postsPerSchedule &&
        s.currentIndex < s.totalPosts
      ) {
        const postId = s.postIds[s.currentIndex];
        const post = await Post.findById(postId);

        if (!post) {
          console.warn(
            `⚠️ Missing post ${postId}; skipping index ${s.currentIndex}`,
          );
          s.currentIndex += 1;
          runFailed = true;
          runMessage = `Missing post at index ${s.currentIndex - 1}`;
          continue;
        }

        if (post.status === "posted") {
          s.currentIndex += 1;
          continue;
        }

        try {
          const platform = post.platform?.toLowerCase();
          if (!platform) {
            console.error(`⚠️ Post ${post._id} has no platform.`);
            runFailed = true;
            runMessage = `Post ${post._id} has no platform`;
            break;
          }

          const socialAccount = s.socialAccountId
            ? await SocialAccount.findOne({
                _id: s.socialAccountId,
                userId: s.userId,
                platform,
              })
            : await SocialAccount.findOne({ userId: s.userId, platform });

          if (!socialAccount) {
            console.error(
              `⚠️ No connected ${platform} account found for user ${s.userId}`,
            );
            runFailed = true;
            runMessage = `No connected ${platform} account found`;
            break;
          }

          const { apiKey, nodeId } = socialAccount;
          let success = false;

          // 🔹 LinkedIn
          if (platform === "linkedin") {
            if (!apiKey) {
              console.error("❌ Missing LinkedIn API key for user", s.userId);
              runFailed = true;
              runMessage = "Missing LinkedIn API key";
              break;
            }

            console.log(`📤 Posting LinkedIn post for user ${s.userId}`);
            success = await postToWebhook(
              process.env.N8N_WEBHOOK_LINKEDIN ||
                "https://lately-boss-gator.ngrok-free.app/webhook/linkdin-post-go",
              {
                linkedinApiKey: apiKey,
                postText: post.postText,
                imageFileName: post.imageFileName,
              },
            );
          }

          // 🔹 Instagram
          else if (platform === "instagram") {
            if (!apiKey || !nodeId) {
              console.error(
                "❌ Missing Instagram credentials for user",
                s.userId,
              );
              runFailed = true;
              runMessage = "Missing Instagram credentials";
              break;
            }

            console.log(`📸 Posting Instagram post for user ${s.userId}`);
            success = await postToWebhook(
              process.env.N8N_WEBHOOK_INSTAGRAM ||
                "https://lately-boss-gator.ngrok-free.app/webhook-test/instagram-posting",
              {
                instagramApiKey: apiKey,
                nodeId,
                postText: post.postText,
                imageFileName: post.imageFileName,
              },
            );
          }

          // 🔹 Facebook
          else if (platform === "facebook") {
            if (!apiKey || !nodeId) {
              console.error(
                "❌ Missing Facebook credentials for user",
                s.userId,
              );
              runFailed = true;
              runMessage = "Missing Facebook credentials";
              break;
            }

            console.log(`📘 Posting Facebook post for user ${s.userId}`);
            success = await postToWebhook(
              process.env.N8N_WEBHOOK_FACEBOOK ||
                "https://lately-boss-gator.ngrok-free.app/webhook-test/facebook-posting",
              {
                facebookApiKey: apiKey,
                nodeId,
                postText: post.postText,
                imageFileName: post.imageFileName,
                image_url: post.imageUrl || post.imageFileName || "",
                platform: "facebook",
                topic: post.topic,
                postCount: 1,
                batchId: post.batchId || "manual",
                userId: s.userId.toString(),
              },
            );
          }

          // ✅ If successfully posted, update post status
          if (success) {
            await Post.findByIdAndUpdate(post._id, {
              status: "posted",
              postedAt: new Date(),
            });
            console.log(`✅ Successfully posted ${post._id} to ${platform}`);
            s.currentIndex += 1;
            sentThisRun += 1;
            lastPostedPostId = post._id;

            const shouldWaitBeforeNextPost =
              sentThisRun < s.postsPerSchedule && s.currentIndex < s.totalPosts;
            if (shouldWaitBeforeNextPost) {
              console.log(
                `⏱️ Waiting ${INTER_POST_DELAY_MS / 1000}s before next post in queue...`,
              );
              await sleep(INTER_POST_DELAY_MS);
            }
          } else {
            console.error(
              `❌ Failed after retries for post ${post._id} (${platform})`,
            );
            runFailed = true;
            runMessage = `Failed to post ${post._id} after retries`;
            break;
          }
        } catch (err) {
          console.error(
            `🔥 Error in scheduler for post ${post._id}:`,
            err.message,
          );
          runFailed = true;
          runMessage = `Scheduler error: ${err.message}`;
          break;
        }
      }

      s.lastRunAt = new Date();
      s.lastPostedPostId = lastPostedPostId;
      if (runFailed && sentThisRun > 0) {
        s.lastRunStatus = "partial";
        s.lastRunMessage = runMessage || "Partially posted in this run";
      } else if (runFailed) {
        s.lastRunStatus = "failed";
        s.lastRunMessage = runMessage || "No posts were sent in this run";
      } else if (sentThisRun > 0) {
        s.lastRunStatus = "success";
        s.lastRunMessage = `Posted ${sentThisRun} post${sentThisRun > 1 ? "s" : ""} in last run`;
      } else {
        s.lastRunStatus = "pending";
        s.lastRunMessage = "No posts were due in this run";
      }

      // 🔹 Update schedule progress
      if (s.currentIndex >= s.totalPosts) {
        s.status = "completed";
        console.log(`🎉 Schedule ${s._id} completed!`);
      } else {
        s.nextRun = addDays(new Date(), getIntervalDays(s.frequency));
        console.log(
          `⏭️ Next run for ${s._id} set to ${s.nextRun.toISOString()}`,
        );
      }
      await s.save();
    }
  } catch (err) {
    console.error("🔥 Scheduler run failed:", err.message);
  } finally {
    isRunning = false;
  }
}

// 🔁 Run scheduler every minute
runScheduler().catch((err) => {
  console.error("🔥 Initial scheduler run failed:", err.message);
});
setInterval(runScheduler, 60 * 1000);
console.log("🕐 Scheduler running every 60 seconds...");
