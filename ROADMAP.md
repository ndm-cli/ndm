## Roadmap

This is the planned future for the NDM project.

- [x] Define initial CLI commands
- [ ] Develop the Python-powered sandbox backend

  - [x] Start Open Sandbox and install packages inside it

    - [x] Sandbox hardening

  - [ ] Execute installed packages

    - [ ] Run `npm install` and capture lifecycle scripts
    - [ ] Run a script, that gets the functions of a package

  - [ ] Collect system activity and logs

    - [ ] Collect system calls with `strace`
    - [ ] Process and analyze collected logs

  - [ ] Build an activity timeline
  - [ ] Define behavior rules and scoring
  - [ ] Integrate the Behavior Engine
  - [ ] Create a report generator
  - [ ] Send analysis results to the Node.js CLI in a structured format

- [ ] Improve CLI output
- [ ] Make installation easy for users
- [ ] Expand automated testing
