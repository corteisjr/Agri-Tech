#!/bin/bash

# Load environment variables
export $(grep -v '^#' .env | xargs)

# This script initializes the database by running the SQL script

# Copy the SQL file to the container
docker cp init_db.sql agri-tech-db:/init_db.sql

# Execute the SQL script inside the PostgreSQL container
docker exec -i agri-tech-db psql -U agri_user -d agri_tech -f /init_db.sql

echo "Database initialized successfully."
