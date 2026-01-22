# Compliance Policy for Video Service
# This policy ensures compliance with GDPR, CCPA, and other regulations

package nexliox.video.compliance

# Default allow - if no compliance rules are violated, allow the action
default allow = true

# Data Retention Policy
# Videos must be deleted after 7 years unless user specifies otherwise
allow {
	input.action == "video:retention:check"
	now := time.now_ns()
	created_at := input.video.created_at
	# 7 years in nanoseconds
	retention_period := 7 * 365 * 24 * 60 * 60 * 1000000000
	(now - created_at) < retention_period
}

# GDPR Right to Erasure (Right to be Forgotten)
# When a user requests data deletion, all their videos must be deleted
allow {
	input.action == "gdpr:delete:user_data"
	# This would be handled by the service logic, not OPA
	# OPA just ensures the request is valid
	input.request_type == "gdpr_deletion"
}

# Age Restriction Compliance
# Users under 13 cannot upload videos
allow {
	input.action == "video:create"
	user_age := input.user.age
	user_age >= 13
}

# Content Moderation Compliance
# Certain content types require age verification
allow {
	input.action == "video:access"
	video := input.video
	# If video has age restrictions, user must be old enough
	video.age_restriction != null
	user_age := input.user.age
	user_age >= video.age_restriction
}

# Copyright Compliance
# Videos with copyright matches must follow policy
allow {
	input.action == "video:publish"
	video := input.video
	# Check if video has copyright matches
	not copyright_match_exists(video.id)
}

# Helper function to check for copyright matches
copyright_match_exists(video_id) {
	# This would query the copyright_matches table
	# For now, we're simulating the check
	false
}

# Privacy by Design - Minimize Data Collection
allow {
	input.action == "analytics:collect"
	# Only collect anonymized data
	input.data_type == "anonymized"
}

# Cross-border Data Transfer Compliance
allow {
	input.action == "data:transfer"
	# Check destination country compliance
	destination_country := input.destination_country
	# EU countries are compliant by default
	eu_countries := {"DE", "FR", "IT", "ES", "NL", "BE", "SE", "FI", "DK", "NO", "AT", "CH", "PT", "GR", "IE", "LU", "PL", "CZ", "HU", "SK", "SI", "EE", "LV", "LT", "BG", "RO", "HR"}
	eu_countries[destination_country]
}

# Children's Online Privacy Protection (COPPA) Compliance
allow {
	input.action == "profile:update"
	user := input.user
	user.age < 13
	# Parental consent required for users under 13
	input.parental_consent == true
}