module.exports = {
  apps: [
    {
      name: "todo-backend",
      cwd: "./backend",
      script: "node",
      args: "server.js",
      env: {
        NODE_ENV: "production",
        PORT: 5000
      },
      error_file: "/var/log/todo/pm2-error.log",
      out_file: "/var/log/todo/pm2-out.log",
      time: true,
      instances: 1,
      exec_mode: "fork"
    }
  ]
};
