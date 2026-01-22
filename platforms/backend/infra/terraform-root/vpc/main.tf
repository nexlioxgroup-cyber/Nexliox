# VPC Module for Nexliox Platform

resource "aws_vpc" "nexliox_vpc" {
  cidr_block           = var.vpc_cidr
  enable_dns_hostnames = true
  enable_dns_support   = true

  tags = {
    Name        = "nexliox-vpc"
    Environment = var.environment
  }
}

resource "aws_internet_gateway" "nexliox_igw" {
  vpc_id = aws_vpc.nexliox_vpc.id

  tags = {
    Name        = "nexliox-igw"
    Environment = var.environment
  }
}

resource "aws_subnet" "public_subnets" {
  count                   = length(var.public_subnet_cidrs)
  vpc_id                  = aws_vpc.nexliox_vpc.id
  cidr_block              = var.public_subnet_cidrs[count.index]
  availability_zone       = var.availability_zones[count.index]
  map_public_ip_on_launch = true

  tags = {
    Name        = "nexliox-public-subnet-${count.index}"
    Environment = var.environment
  }
}

resource "aws_route_table" "public_rt" {
  vpc_id = aws_vpc.nexliox_vpc.id

  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.nexliox_igw.id
  }

  tags = {
    Name        = "nexliox-public-rt"
    Environment = var.environment
  }
}

resource "aws_route_table_association" "public_rt_assoc" {
  count          = length(var.public_subnet_cidrs)
  subnet_id      = aws_subnet.public_subnets[count.index].id
  route_table_id = aws_route_table.public_rt.id
}