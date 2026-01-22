# Vault policies for Nexliox platform

# Admin policy - full access to all secrets
path "secret/*" {
  capabilities = ["create", "read", "update", "delete", "list"]
}

path "auth/*" {
  capabilities = ["create", "read", "update", "delete", "list"]
}

path "sys/*" {
  capabilities = ["create", "read", "update", "delete", "list"]
}

# Service policy - limited access to service-specific secrets
path "secret/data/services/{{service_name}}/*" {
  capabilities = ["create", "read", "update", "delete"]
}

path "secret/metadata/services/{{service_name}}/*" {
  capabilities = ["list"]
}

# Database policy - access to database credentials
path "database/creds/nexliox-*" {
  capabilities = ["read"]
}

# PKI policy - access to certificates
path "pki/sign/nexliox" {
  capabilities = ["create", "update"]
}

path "pki/issue/nexliox" {
  capabilities = ["create", "update"]
}

# Transit policy - access to encryption/decryption
path "transit/encrypt/nexliox-*" {
  capabilities = ["create", "update"]
}

path "transit/decrypt/nexliox-*" {
  capabilities = ["create", "update"]
}

path "transit/sign/nexliox-*" {
  capabilities = ["create", "update"]
}

path "transit/verify/nexliox-*" {
  capabilities = ["create", "update"]
}