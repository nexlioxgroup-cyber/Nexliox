package socialgraph

# Default decision is deny
default allow = false

# Allow users to follow other users
allow {
    input.action == "follow"
    input.authenticated == true
}

# Allow users to unfollow other users
allow {
    input.action == "unfollow"
    input.authenticated == true
}

# Allow users to block other users
allow {
    input.action == "block"
    input.authenticated == true
}

# Allow users to unblock other users
allow {
    input.action == "unblock"
    input.authenticated == true
}

# Allow users to mute other users
allow {
    input.action == "mute"
    input.authenticated == true
}

# Allow users to unmute other users
allow {
    input.action == "unmute"
    input.authenticated == true
}

# Allow users to view their own followers
allow {
    input.action == "view_followers"
    input.authenticated == true
    input.userId == input.targetUserId
}

# Allow users to view their own following
allow {
    input.action == "view_following"
    input.authenticated == true
    input.userId == input.targetUserId
}

# Allow users to view mutuals
allow {
    input.action == "view_mutuals"
    input.authenticated == true
}

# Allow users to create follow requests
allow {
    input.action == "create_follow_request"
    input.authenticated == true
}

# Allow users to accept follow requests
allow {
    input.action == "accept_follow_request"
    input.authenticated == true
    # Additional logic would be needed to check if the user owns the follow request
}

# Allow users to reject follow requests
allow {
    input.action == "reject_follow_request"
    input.authenticated == true
    # Additional logic would be needed to check if the user owns the follow request
}

# Allow users to view their own follow requests
allow {
    input.action == "view_follow_requests"
    input.authenticated == true
}

# Allow users to view their own counters
allow {
    input.action == "view_counters"
    input.authenticated == true
    input.userId == input.targetUserId
}