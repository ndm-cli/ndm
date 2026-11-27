# Roadmap

This is the planned future for the NDM project.

## Version 1.0.0

The plan for version 1.0.0 is to have a working CLI, that sends requests to the backend. The backend then will execute the package in a secure sandbox. During the execution, logs will be collected and after the execution summarized in a metrics report. Information about the analysis process will be sent back using SSE. After the analysis is finished, the CLI will display the results and the backend will save them in a database for future requests.

### Goals

- [x] Define initial CLI commands
- [x] Develop the Python-powered sandbox backend

  - [x] Start Open Sandbox and install packages inside it

    - [x] Sandbox hardening

  - [x] Execute installed packages

    - [x] Run `npm install` and capture lifecycle scripts
    - [x] Run a script, that gets the functions of a package

  - [x] Collect system activity and logs

    - [x] Collect system calls
    - [x] Summarize system calls and logs into a report

  - [x] Send analysis results to the Node.js CLI in a structured format

  - [x] Save analysis results in a database for future requests
  - [x] Implement SSE to send analysis progress to the CLI
  - [x] Implement a FIFO queue to handle multiple requests

## Version 2.0.0

The main goal of version 2.0.0 is to add a reliable way to determine if a package is malicious or not.
How exactly this will be done is still to be determined, but the plan is to use data analysis to find common patterns in malicious packages and use that to determine if a package is malicious or not. This will be done by analyzing the system calls and logs collected during the analysis process.
