# IAM Module for Nexliox Platform

resource "aws_iam_group" "nexliox_admins" {
  name = "nexliox-admins-${var.environment}"

  tags = {
    Name        = "nexliox-admins"
    Environment = var.environment
  }
}

resource "aws_iam_group" "nexliox_developers" {
  name = "nexliox-developers-${var.environment}"

  tags = {
    Name        = "nexliox-developers"
    Environment = var.environment
  }
}

resource "aws_iam_group" "nexliox_devops" {
  name = "nexliox-devops-${var.environment}"

  tags = {
    Name        = "nexliox-devops"
    Environment = var.environment
  }
}

resource "aws_iam_group_policy_attachment" "nexliox_admin_policy" {
  group      = aws_iam_group.nexliox_admins.name
  policy_arn = "arn:aws:iam::aws:policy/AdministratorAccess"
}

resource "aws_iam_group_policy_attachment" "nexliox_developer_policy" {
  group      = aws_iam_group.nexliox_developers.name
  policy_arn = "arn:aws:iam::aws:policy/PowerUserAccess"
}

resource "aws_iam_group_policy_attachment" "nexliox_devops_policy" {
  group      = aws_iam_group.nexliox_devops.name
  policy_arn = "arn:aws:iam::aws:policy/JobFunction/DevOpsEngineer"
}