# DNS Variables

variable "api_server_ip" {
  description = "IP address of the API server"
  type        = string
  default     = "1.2.3.4"
}

variable "frontend_server_ip" {
  description = "IP address of the frontend server"
  type        = string
  default     = "5.6.7.8"
}

variable "admin_server_ip" {
  description = "IP address of the admin server"
  type        = string
  default     = "9.10.11.12"
}