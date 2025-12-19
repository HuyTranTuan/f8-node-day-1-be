import { log } from "node:console";
import { createServer } from "node:http";

const PORT = 3000;

let taskId = 0;
const db = {
  tasks: [],
};

const server = createServer((req, res) => {
  const reqURL = req.url;
  const reqMethod = req.method;

  let response = {
    status: 200,
  };

  // GET api/tasks
  if (reqMethod === "GET" && reqURL === "/favicon") {
    return serverResponseIgnoreFavicon(res, 404);
  }

  // GET api/tasks
  if (reqMethod === "GET" && reqURL === "/api/tasks") {
    response.data = db.tasks;
    return serverResponse(res, response);
  }

  // GET api/tasks/id
  if (reqMethod === "GET" && reqURL.startsWith("/api/tasks/")) {
    const id = +req.url.split("/").pop();
    const task = db.tasks.find((_task) => _task.id === id);
    if (task) {
      response.data = task;
    } else {
      response.status = 404;
      response.message = "Resource not found!";
    }
    return serverResponse(res, response);
  }

  // POST api/tasks/id
  if (reqMethod === "POST" && reqURL === "/api/tasks") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
    });
    req.on("end", () => {
      response.data = JSON.parse(body);
      response.data.id = ++taskId;
      db.tasks.push(response.data);
      serverResponse(res, response);
    });
    return;
  }

  // PUT/PATCH api/tasks/id
  if (
    reqMethod === "PUT" ||
    (reqMethod === "PATCH" && reqURL.startsWith("/api/tasks/"))
  ) {
    const id = +req.url.split("/").pop();

    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
    });
    req.on("end", () => {
      const bodyParser = JSON.parse(body);
      db.tasks.map((_task) => {
        _task.id === id ? (_task.title = bodyParser.title) : _task;
      });
      response.data = { message: "Edit successfully!" };
      serverResponse(res, response);
    });
    return;
  }

  // DELETE api/tasks/id
  if (reqMethod === "DELETE" && reqURL.startsWith("/api/tasks/")) {
    const id = +req.url.split("/").pop();
    db.tasks = db.tasks.filter((_task) => _task.id !== id);
    response.message = { message: "deleted task!" };
    return serverResponse(res, response);
  }
});

server.listen(PORT, "127.0.0.1", () => {
  log(`Server running at 127.0.0.1:${PORT}`);
});

function serverResponse(res, data) {
  res.writeHead(data.status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}
function serverResponseIgnoreFavicon(res, status) {
  res.writeHead(status, { "Content-Type": "image/x-icon" });
  log("Ignored favicon request!");
  res.end();
}
