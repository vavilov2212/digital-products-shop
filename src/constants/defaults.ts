// STORAGE_KIND overrides the NODE_ENV-based default: production deployments
// without an S3 bucket must set STORAGE_KIND=local (ephemeral on serverless
// hosts — acceptable, only admin-uploaded images use it).
const defaults = {
  storage:
    (process.env.STORAGE_KIND as "s3" | "local" | undefined) ??
    (process.env.NODE_ENV === "production" ? "s3" : "local"),
};

export default defaults;
