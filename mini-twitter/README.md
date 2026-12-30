# Lab 10 - Docker, Railway and GitHub Actions

This folder contains the Mini Twitter application from the MongoDB version of the web-development lab. The API and built React frontend share one Express server and one public URL.

## Local Docker

From the repository root:

    cd mini-twitter
    docker build -t lab10-backend .
    docker compose up --build -d
    curl.exe http://localhost:5000/api/health
    docker compose ps
    docker compose logs backend

Expected health body: {"status":"ok"}.
Visit http://localhost:5000 to create a post and comment. MongoDB uses the named mongo_data volume.

For the separate docker run requirement, stop the Compose backend but leave its MongoDB running:

    docker compose stop backend
    docker compose up -d mongo
    docker network ls

Use the network name listed for the Compose project (normally mini-twitter_default):

    docker run --rm --network mini-twitter_default -p 5000:5000 -e PORT=5000 -e MONGO_URI=mongodb://mongo:27017/mini_twitter lab10-backend

Stop it with Ctrl+C; then docker compose down. Do not add -v unless you intend to erase saved data.

## GitHub

Copy the archive's mini-twitter and .github folders into C:\web-lab\web-dev-lab-github (merge folders; do not delete other labs). Review git status and git diff, then:

    git add mini-twitter .github/workflows/ci.yml
    git commit -m "Complete Lab 10 Docker and CI"
    git push origin main

The workflow runs npm ci, npm test and docker build for mini-twitter. The test uses Node's built-in test runner and fetch (no additional downloads needed); it imports the Express application without connecting to MongoDB.

## Railway

1. Create a Railway project from your GitHub repo. Set the backend Root Directory to /mini-twitter; the Dockerfile is detected there.
2. Add a MongoDB service named MongoDB. In the backend service variables set MONGO_URI to the MongoDB service's private connection URL using a reference variable (normally ${{MongoDB.MONGO_URL}}; choose the actual name shown by Railway). PORT is injected by Railway.
3. Generate a backend public domain and visit https://YOUR-DOMAIN/api/health. Save the actual public URL.
4. In backend service settings enable Wait for CI on the deployed main branch.
5. Open the GitHub Actions tab, select the successful CI run and capture it.
6. In mini-twitter/tests/health.test.js change assert.equal(response.status, 200) to 500. Commit and push this intentional failure yourself. Capture the failed Actions run and Railway's skipped deployment.
7. Restore 200, commit and push yourself. Wait until CI and Railway are green again. Confirm the public health endpoint.
8. Add the actual public URL and genuine green/red screenshots to the final report.

No account passwords, database credentials or secret .env files are included.
