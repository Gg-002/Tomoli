module.exports = {
  apps: [
    {
      name: 'tomoli-contact',
      cwd: './server',
      script: 'server.js',
      env: {
        NODE_ENV: 'production',
        PORT: 8787,
        ALLOWED_ORIGIN: 'https://www.tomoliapparel.com',
        DATA_FILE: '/var/lib/tomoli/inquiries.db'
      }
    }
  ]
};
