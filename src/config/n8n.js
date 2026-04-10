// src/config/n8n.js
// All webhook URLs are now configured via environment variables
// Import from process.env for runtime configuration

export const N8N_WEBHOOKS = {
  // LinkedIn Post Generation Webhooks
  customApi:
    process.env.N8N_WEBHOOK_LINKEDIN_MULTIPOST ||
    process.env.NEXT_PUBLIC_N8N_WEBHOOK_LINKEDIN_MULTIPOST ||
    "https://lately-boss-gator.ngrok-free.app/webhook-test/linkdin-post-start-multiplepost-loopfn",
  linkedinMultipostWithLogo:
    process.env.N8N_WEBHOOK_LINKEDIN_MULTIPOST_WITH_LOGO ||
    process.env.NEXT_PUBLIC_N8N_WEBHOOK_LINKEDIN_MULTIPOST_WITH_LOGO ||
    "https://lately-boss-gator.ngrok-free.app/webhook-test/linkdin-post-start-multiplepost-loopfn-withlogo",

  // Instagram Post Generation Webhook
  instagram:
    process.env.N8N_WEBHOOK_INSTAGRAM_GENERATION ||
    process.env.NEXT_PUBLIC_N8N_WEBHOOK_INSTAGRAM_GENERATION ||
    "https://lately-boss-gator.ngrok-free.app/webhook-test/instagram-post-start-withoutlogo",
  instagramWithLogo:
    process.env.N8N_WEBHOOK_INSTAGRAM_WITH_LOGO ||
    process.env.NEXT_PUBLIC_N8N_WEBHOOK_INSTAGRAM_WITH_LOGO ||
    process.env.N8N_WEBHOOK_INSTAGRAM_GENERATION ||
    process.env.NEXT_PUBLIC_N8N_WEBHOOK_INSTAGRAM_GENERATION ||
    "https://lately-boss-gator.ngrok-free.app/webhook-test/instagram-post-start-withoutlogo",

  // Facebook Post Generation Webhooks
  facebook:
    process.env.N8N_WEBHOOK_FACEBOOK_GENERATION ||
    process.env.NEXT_PUBLIC_N8N_WEBHOOK_FACEBOOK_GENERATION ||
    "https://lately-boss-gator.ngrok-free.app/webhook-test/facebook-postgeneration-begin",
  facebookWithUrl:
    process.env.N8N_WEBHOOK_FACEBOOK_WITH_URL ||
    process.env.NEXT_PUBLIC_N8N_WEBHOOK_FACEBOOK_WITH_URL ||
    "https://lately-boss-gator.ngrok-free.app/webhook-test/facebook-postgeneration-begin-withurl",

  // Utility Webhooks (public side)
  NEXT_PUBLIC_N8N_CONTACT_URL:
    process.env.N8N_WEBHOOK_CONTACT_FORM ||
    process.env.NEXT_PUBLIC_N8N_WEBHOOK_CONTACT_FORM ||
    "https://lately-boss-gator.ngrok-free.app/webhook-test/10f029ee-3fe2-44e7-b80b-contact-us",
  NEXT_PUBLIC_N8N_VALIDATE_LOGO_URL:
    process.env.N8N_WEBHOOK_VALIDATE_LOGO ||
    process.env.NEXT_PUBLIC_N8N_WEBHOOK_VALIDATE_LOGO ||
    "https://lately-boss-gator.ngrok-free.app/webhook-test/0c10c29c-32f7-48f1-8e8d-validate-logourl",
};

// customApi: "https://lately-boss-gator.ngrok-free.app/webhook-test/linkdin-post-start-multiplepost-loopfn"
