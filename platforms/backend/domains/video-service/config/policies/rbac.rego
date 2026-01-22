# Role-Based Access Control (RBAC) Policy for Video Service
# This policy defines who can perform what actions on video resources

package nexliox.video.rbac

# Default deny - if no rules match, access is denied
default allow = false

# Roles hierarchy
# admin > moderator > creator > user > anonymous

# Role definitions
role_permissions := {
	"admin": [
		"video:create", "video:read", "video:update", "video:delete",
		"video:publish", "video:block", "video:monetize",
		"transcoding:manage", "caption:manage", "fingerprint:manage",
		"copyright:dispute", "copyright:policy"
	],
	"moderator": [
		"video:read", "video:update", "video:block",
		"caption:manage", "fingerprint:manage",
		"copyright:dispute", "copyright:policy"
	],
	"creator": [
		"video:create", "video:read", "video:update", "video:delete",
		"caption:manage", "copyright:dispute"
	],
	"user": [
		"video:read"
	],
	"anonymous": [
		"video:read:public"
	]
}

# User roles mapping
user_roles[user_id] = role {
	# This would be populated from the database or JWT claims
	# For now, we're defining sample mappings
	user_id := input.user_id
	role := input.user_role
}

# Check if user has specific permission
allow {
	# Get user's role
	role := user_roles[input.user_id]
	
	# Get permissions for this role
	permissions := role_permissions[role]
	
	# Check if requested action is in permissions
	action := input.action
	permissions[_] == action
}

# Special case: Public videos can be viewed by anonymous users
allow {
	input.action == "video:read:public"
	input.video.visibility == "public"
	input.user_role == "anonymous"
}

# Special case: Video owners can always read their own videos
allow {
	input.action == "video:read"
	input.video.user_id == input.user_id
}

# Special case: Video owners can update/delete their own videos
allow {
	action := input.action
	action == "video:update" || action == "video:delete"
	input.video.user_id == input.user_id
}

# Special case: Moderators can manage any video
allow {
	user_role := user_roles[input.user_id]
	user_role == "admin" || user_role == "moderator"
	action := input.action
	action == "video:block" || action == "video:monetize"
}