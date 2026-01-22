package events_scheduling

# RBAC policy for Events & Scheduling Service

# Roles
role_admin := "admin"
role_user := "user"
role_host := "host"

# Permissions
permission_create_event := "create_event"
permission_update_event := "update_event"
permission_delete_event := "delete_event"
permission_publish_event := "publish_event"
permission_cancel_event := "cancel_event"
permission_create_rsvp := "create_rsvp"
permission_update_rsvp := "update_rsvp"
permission_delete_rsvp := "delete_rsvp"
permission_create_ticket := "create_ticket"
permission_update_ticket := "update_ticket"
permission_delete_ticket := "delete_ticket"
permission_pay_ticket := "pay_ticket"
permission_refund_ticket := "refund_ticket"

# Role-based permissions
role_permissions[role_admin] = [
    permission_create_event,
    permission_update_event,
    permission_delete_event,
    permission_publish_event,
    permission_cancel_event,
    permission_create_rsvp,
    permission_update_rsvp,
    permission_delete_rsvp,
    permission_create_ticket,
    permission_update_ticket,
    permission_delete_ticket,
    permission_pay_ticket,
    permission_refund_ticket
]

role_permissions[role_host] = [
    permission_create_event,
    permission_update_event,
    permission_publish_event,
    permission_cancel_event,
    permission_create_ticket,
    permission_update_ticket,
    permission_refund_ticket
]

role_permissions[role_user] = [
    permission_create_rsvp,
    permission_update_rsvp,
    permission_delete_rsvp,
    permission_create_ticket,
    permission_pay_ticket
]

# Check if user has permission
allow {
    user_role := input.user.role
    required_permission := input.permission
    role_permissions[user_role][required_permission]
}

# Hosts can only manage their own events
allow {
    input.user.role == role_host
    input.permission == permission_update_event
    input.user.id == input.event.host_id
}

allow {
    input.user.role == role_host
    input.permission == permission_delete_event
    input.user.id == input.event.host_id
}

allow {
    input.user.role == role_host
    input.permission == permission_publish_event
    input.user.id == input.event.host_id
}

allow {
    input.user.role == role_host
    input.permission == permission_cancel_event
    input.user.id == input.event.host_id
}

allow {
    input.user.role == role_host
    input.permission == permission_create_ticket
    input.user.id == input.event.host_id
}

allow {
    input.user.role == role_host
    input.permission == permission_update_ticket
    input.user.id == input.event.host_id
}

allow {
    input.user.role == role_host
    input.permission == permission_refund_ticket
    input.user.id == input.event.host_id
}

# Users can only manage their own RSVPs and tickets
allow {
    input.user.role == role_user
    input.permission == permission_update_rsvp
    input.user.id == input.rsvp.user_id
}

allow {
    input.user.role == role_user
    input.permission == permission_delete_rsvp
    input.user.id == input.rsvp.user_id
}

allow {
    input.user.role == role_user
    input.permission == permission_create_ticket
    input.user.id == input.ticket.owner_id
}

allow {
    input.user.role == role_user
    input.permission == permission_pay_ticket
    input.user.id == input.ticket.owner_id
}