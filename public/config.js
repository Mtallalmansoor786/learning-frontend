// Placeholder for local dev / build time. In the Docker image this file is
// regenerated at container startup (see docker/docker-entrypoint.sh) from the
// API_URL environment variable, so the same built image can point at a
// different backend without rebuilding — useful since EC2 public IPs can
// change between deploys.
window.__APP_CONFIG__ = {};
