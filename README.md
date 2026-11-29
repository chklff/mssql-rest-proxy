
# MSSQL REST Proxy

## Overview
MSSQL REST Proxy is a Node.js application providing a RESTful API interface for interacting with a Microsoft SQL Server database. It enables executing SQL queries through a bearer-authenticated HTTPS endpoint.

## Features
- Execute SQL queries via REST API endpoints.
- Retrieve detailed information about query execution, including record sets, rows affected, and more.
- Support for a variety of SQL operations: SELECT, INSERT, UPDATE, DELETE.

## Prerequisites
- Node.js 24 for the documented runtime
- Microsoft SQL Server
- Access to modify environment variables for secure credential storage.

## Installation

### Clone the Repository
```
git clone [your-repo-url]
cd [your-repo-directory]
```

### Setting Up Environment Variables
Create a `.env` file in the root directory with the following content:

```
DB_USER=yourDatabaseUsername
DB_PASSWORD=yourDatabasePassword
DB_SERVER=yourDatabaseServer
DB_DATABASE=yourDatabaseName
DB_PORT=yourDatabasePort
HOST=127.0.0.1
PORT=5478
NODE_ENV=production
TRUST_SERVER=false
API_TOKEN=
API_HOSTNAME=api.example.com
```

Generate a token with `openssl rand -hex 32` and set `API_TOKEN` in the server environment. Configure the same secret on authorized clients. Startup requires a whitespace-free token of at least 32 bytes.

Keep `TRUST_SERVER=false` in production. For a private CA, configure the issuing CA for Node (for example with `NODE_EXTRA_CA_CERTS` pointing to a readable PEM file). Only isolated local development with `NODE_ENV=development` permits `TRUST_SERVER=true`.

### Install Dependencies
```
npm install
```

## Usage

### Running the Application

#### With Docker Compose (Recommended)
Set `API_HOSTNAME` in `.env` to a public DNS name that resolves to this host, then allow inbound TCP and UDP traffic on port 443. Docker Compose keeps the Node.js listener on a private container network and exposes Caddy as the only public service. Caddy obtains and renews a publicly trusted certificate using the TLS-ALPN challenge, so port 80 is not published.

Start the application and TLS proxy:
```bash
docker compose up --build
```
After running this command, the MSSQL REST Proxy will be available at `https://api.example.com`, using the hostname configured by `API_HOSTNAME`.

#### With Node.js
If you prefer to start the server manually using Node.js, run:
```
npm start
```
This launches the MSSQL REST Proxy at `http://127.0.0.1:5478` for local development. The listener is loopback-only by default; do not set `HOST=0.0.0.0` unless the listener is isolated behind a trusted TLS terminator such as the supplied Compose deployment.

### API Endpoints

#### Test Database Connection
- **Endpoint:** `/test-db`
- **Method:** `GET`
- **Description:** Tests the connection to the database and returns a list of available tables.

```bash
  curl --request GET 'https://api.example.com/test-db' --header "Authorization: Bearer $API_TOKEN"
```

#### Execute Query
- **Endpoint:** `/query`
- **Method:** `POST`
- **Body:** `{ "sql": "your SQL query here" }`
- **Content-Type:** `application/json`
- **Description:** Executes the provided SQL query and returns the result.

```bash
  curl --request POST 'https://api.example.com/query' --header "Authorization: Bearer $API_TOKEN" --header 'Content-Type: application/json' --data-raw '{
    "sql": "SELECT * FROM your_table;"
  }'
```

## Security and Best Practices
- Never expose sensitive database credentials.
- Use environment variables for configuration.
- Grant the database account only the permissions authorized token holders need.
- Send API requests only to the HTTPS endpoint; never expose the Node.js listener directly to a network.
- This API should be used in a secure environment, as it can execute arbitrary SQL queries.

## Contributing
Contributions to this project are welcome. Please fork the repository and submit a pull request.
