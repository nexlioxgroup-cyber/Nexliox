# RBAC policy for Nexliox platform
package rbac

# Default decision is deny
default allow = false

# Allow if the user has the required role for the resource
allow {
    # Get the user roles from the input
    user_roles := input.user.roles
    
    # Get the required role for the resource and action
    required_role := get_required_role(input.resource, input.action)
    
    # Check if user has the required role
    required_role == user_roles[_]
}

# Define role requirements for different resources and actions
get_required_role(resource, action) = role {
    resource == "user-profile"
    action == "read"
    role := "user"
} {
    resource == "user-profile"
    action == "write"
    role := "user"
} {
    resource == "user-profile"
    action == "delete"
    role := "admin"
} {
    resource == "admin-panel"
    action == "access"
    role := "admin"
} {
    resource == "payments"
    action == "process"
    role := "finance"
} {
    resource == "payments"
    action == "view"
    role := "finance"
} {
    resource == "content"
    action == "publish"
    role := "content-creator"
} {
    resource == "content"
    action == "moderate"
    role := "moderator"
} {
    resource == "analytics"
    action == "view"
    role := "analyst"
}

# Allow admins to do anything
allow {
    "admin" == input.user.roles[_]
}

# Allow service accounts to access internal APIs
allow {
    input.user.type == "service-account"
    startswith(input.resource, "internal")
}