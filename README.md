# Veterinary Clinic Platform

A comprehensive management system for veterinary practices, enabling them to schedule appointments, manage patient records, and securely communicate with pet owners.

## Features

*   Appointment scheduling
*   Patient record management
*   Secure communication with pet owners
*   Role-based access control (RBAC)
*   End-to-end encryption
*   Comprehensive audit logging
*   Data minimization
*   GDPR/CCPA/PCI compliance

## Getting Started

### Prerequisites

*   Docker
*   Docker Compose
*   Node.js
*   npm
*   Python 3.6+
*   PostgreSQL
*   Redis

### Installation

1.  Clone the repository:

    ```bash
    git clone <repository_url>
    cd veterinary-clinic-platform
    ```

2.  Configure the environment variables:

    ```bash
    cp .env.example .env
    # Edit .env with your configuration
    ```

3.  Start the application using Docker Compose:

    ```bash
    docker-compose up -d
    ```

4.  Install frontend dependencies:

    ```bash
    cd frontend
    npm install
    npm start
    ```

5.  Install backend dependencies:

    ```bash
    cd backend
    pip install -r requirements.txt
    ```

## Usage

*   Access the frontend at `http://localhost:3000`
*   Access the backend API at `http://localhost:5000`
*   Access PgAdmin at `http://localhost:5050`
*   Access Redis Commander at `http://localhost:8081`
*   Access Grafana at `http://localhost:3001` (admin/admin)
*   Access Prometheus at `http://localhost:9090`
*   Access Alertmanager at `http://localhost:9093`

## Deployment

For production deployment, refer to the `docker-compose.prod.yml` file and ensure proper SSL configuration with Nginx.

## Contributing

Contributions are welcome! Please submit a pull request with a clear description of your changes.

## License

MIT License