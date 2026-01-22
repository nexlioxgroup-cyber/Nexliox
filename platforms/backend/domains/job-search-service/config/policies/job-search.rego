# Job Search Service Authorization Policies
#
# These policies define access control rules for the Job Search Service
# using the Open Policy Agent (OPA) Rego language.

package jobsearch

# Default decision is deny
default allow = false

# Allow authenticated users to search for jobs
allow {
    input.method = "GET"
    input.path = "/api/v1/jobs"
    input.user.authenticated = true
}

# Allow authenticated users to view job details
allow {
    input.method = "GET"
    startswith(input.path, "/api/v1/jobs/")
    input.user.authenticated = true
}

# Allow authenticated users to apply for jobs
allow {
    input.method = "POST"
    startswith(input.path, "/api/v1/jobs/")
    endswith(input.path, "/apply")
    input.user.authenticated = true
}

# Allow authenticated users to manage their applications
allow {
    input.method = "GET"
    input.path = "/api/v1/applications"
    input.user.authenticated = true
}

# Allow admins to manage all job postings
allow {
    input.method = "POST"
    input.path = "/api/v1/jobs"
    input.user.role = "admin"
}

allow {
    input.method = "PUT"
    startswith(input.path, "/api/v1/jobs/")
    input.user.role = "admin"
}

allow {
    input.method = "DELETE"
    startswith(input.path, "/api/v1/jobs/")
    input.user.role = "admin"
}

# Allow authenticated users to create job alerts
allow {
    input.method = "POST"
    input.path = "/api/v1/alerts"
    input.user.authenticated = true
}

# Allow authenticated users to manage their alerts
allow {
    input.method = "GET"
    input.path = "/api/v1/alerts"
    input.user.authenticated = true
}

allow {
    input.method = "PUT"
    startswith(input.path, "/api/v1/alerts/")
    input.user.authenticated = true
}

allow {
    input.method = "DELETE"
    startswith(input.path, "/api/v1/alerts/")
    input.user.authenticated = true
}