#!/bin/bash

# Create certs directory
mkdir -p ../certs

# Generate CA private key
openssl genrsa -out ../certs/ca-key.pem 2048

# Generate CA certificate
openssl req -new -x509 -key ../certs/ca-key.pem -out ../certs/ca-cert.pem -days 3650 -subj "/CN=AI-Gateway-CA"

# Generate server private key
openssl genrsa -out ../certs/server-key.pem 2048

# Generate server certificate signing request
openssl req -new -key ../certs/server-key.pem -out ../certs/server-csr.pem -subj "/CN=ai-gateway-service"

# Generate server certificate
openssl x509 -req -in ../certs/server-csr.pem -CA ../certs/ca-cert.pem -CAkey ../certs/ca-key.pem -CAcreateserial -out ../certs/server-cert.pem -days 3650

# Generate client private key
openssl genrsa -out ../certs/client-key.pem 2048

# Generate client certificate signing request
openssl req -new -key ../certs/client-key.pem -out ../certs/client-csr.pem -subj "/CN=ai-gateway-client"

# Generate client certificate
openssl x509 -req -in ../certs/client-csr.pem -CA ../certs/ca-cert.pem -CAkey ../certs/ca-key.pem -CAcreateserial -out ../certs/client-cert.pem -days 3650

# Clean up CSR files
rm ../certs/server-csr.pem ../certs/client-csr.pem ../certs/ca-cert.srl

echo "Certificates generated successfully!"