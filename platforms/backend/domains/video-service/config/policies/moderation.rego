# Content Moderation Policy for Video Service
# This policy defines rules for content moderation and safety

package nexliox.video.moderation

# Default allow - content is allowed unless explicitly blocked
default allow = true

# Content categories that require moderation
restricted_categories := {
	"violence", "hate_speech", "nudity", "drugs", 
	"weapons", "self_harm", "sexual_content", "misinformation"
}

# Automatic blocking for certain content types
allow {
	input.action == "video:publish"
	content_category := input.video.category
	# If content is in restricted categories, it needs manual review
	not restricted_categories[content_category]
}

# Age-appropriate content filtering
allow {
	input.action == "video:access"
	video := input.video
	user := input.user
	# Check if video content is appropriate for user's age
	is_age_appropriate(video, user)
}

# Helper function to determine if content is age-appropriate
is_age_appropriate(video, user) {
	video.age_rating <= user.age
}

is_age_appropriate(video, user) {
	# If no age rating is set, assume it's appropriate for all ages
	video.age_rating == null
}

# Community guidelines enforcement
allow {
	input.action == "video:publish"
	video := input.video
	# Check against community guidelines
	not violates_community_guidelines(video)
}

# Helper function to check community guidelines violations
violates_community_guidelines(video) {
	# This would integrate with AI moderation services
	# For now, we're simulating the check
	false
}

# Reporting policy - users can report inappropriate content
allow {
	input.action == "video:report"
	# Anyone can report content
	true
}

# Repeat violation policy - users with multiple violations get restricted
allow {
	input.action == "video:upload"
	user := input.user
	# Check user's violation history
	not has_multiple_violations(user.id)
}

# Helper function to check for multiple violations
has_multiple_violations(user_id) {
	# This would query the database for user violations
	# For now, we're simulating the check
	false
}

# Copyright infringement detection
allow {
	input.action == "video:publish"
	video := input.video
	# Check for copyright matches before publishing
	not has_copyright_matches(video.id)
}

# Helper function to check for copyright matches
has_copyright_matches(video_id) {
	# This would query the copyright_matches table
	# For now, we're simulating the check
	false
}