# Data Encryption Policy for Video Service
# This policy ensures sensitive data is properly encrypted

package nexliox.video.encryption

# Default deny - if encryption policy is not met, deny access
default allow = false

# Sensitive data fields that must be encrypted
sensitive_fields := {
	"video.captions", "video.metadata.private", 
	"user.analytics", "video.view_history"
}

# Encryption requirements
encryption_standards := {
	"algorithm": "AES-256-GCM",
	"key_management": "vault",
	"key_rotation": "90_days"
}

# Check if data is properly encrypted
allow {
	input.action == "data:store"
	field := input.field
	# If field is sensitive, check encryption
	sensitive_fields[field]
	is_encrypted(input.data)
}

# Check if data retrieval is allowed
allow {
	input.action == "data:retrieve"
	field := input.field
	# If field is sensitive, user needs appropriate permissions
	sensitive_fields[field]
	has_permission(input.user, field)
}

# Helper function to check if data is encrypted
is_encrypted(data) {
	# Check if data has encryption metadata
	data.encrypted == true
	data.encryption_algorithm == encryption_standards.algorithm
}

# Helper function to check user permissions
has_permission(user, field) {
	# Admins can access all data
	user.role == "admin"
}

has_permission(user, field) {
	# Users can access their own data
	user.id == data.user_id
}

has_permission(user, field) {
	# Moderators can access for moderation purposes
	user.role == "moderator"
	input.purpose == "moderation"
}

# Key rotation compliance
allow {
	input.action == "key:rotate"
	# Only security service can rotate keys
	input.service == "security"
}

# Data at rest encryption
allow {
	input.action == "storage:write"
	# All stored data must be encrypted
	input.data.encrypted == true
}

# Data in transit encryption
allow {
	input.action == "network:transmit"
	# All network transmission must use TLS
	input.tls_enabled == true
}

# Audit logging for sensitive data access
allow {
	input.action == "audit:log"
	# All sensitive data access must be logged
	input.data.sensitive == true
}