# DNS Configuration for Nexliox Platform

# This is an example configuration for Route53 DNS records
# In a real implementation, you would replace "example.com" with your actual domain

resource "aws_route53_zone" "nexliox_zone" {
  name = "nexliox.com"
}

resource "aws_route53_record" "api" {
  zone_id = aws_route53_zone.nexliox_zone.zone_id
  name    = "api.nexliox.com"
  type    = "A"
  ttl     = "300"
  records = [var.api_server_ip]
}

resource "aws_route53_record" "www" {
  zone_id = aws_route53_zone.nexliox_zone.zone_id
  name    = "www.nexliox.com"
  type    = "A"
  ttl     = "300"
  records = [var.frontend_server_ip]
}

resource "aws_route53_record" "root" {
  zone_id = aws_route53_zone.nexliox_zone.zone_id
  name    = "nexliox.com"
  type    = "A"
  ttl     = "300"
  records = [var.frontend_server_ip]
}

resource "aws_route53_record" "admin" {
  zone_id = aws_route53_zone.nexliox_zone.zone_id
  name    = "admin.nexliox.com"
  type    = "A"
  ttl     = "300"
  records = [var.admin_server_ip]
}