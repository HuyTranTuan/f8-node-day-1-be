import { log } from "node:console";
import { createServer } from "node:http";

const PORT = 3000;

let taskId = 0;
const db = {
  tasks: [],
};

const server = createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  const reqURL = req.url;
  const reqMethod = req.method;

  let response = {
    status: 200,
  };

  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "OPTIONS, POST, PUT, GET, DELETE",
    "Access-Control-Allow-Headers": "Content-Type",
  };
  if (reqMethod === "OPTIONS") {
    res.writeHead(204, headers);
    res.end();
    return;
  }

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
        if (_task.id === id) {
          _task.title = bodyParser.title;
          response.data = _task;
        } else {
          response.data = { message: "Edit failed!" };
        }
      });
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
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "OPTIONS, POST, GET, DELETE",
    "Access-Control-Allow-Headers": "Content-Type",
  };
  res.writeHead(data.status, headers);
  res.end(JSON.stringify(data));
}
function serverResponseIgnoreFavicon(res, status) {
  res.writeHead(status, { "Content-Type": "image/x-icon" });
  log("Ignored favicon request!");
  res.end();
}
