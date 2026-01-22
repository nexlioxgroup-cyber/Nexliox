# EKS Module for Nexliox Platform

resource "aws_iam_role" "nexliox_eks_cluster_role" {
  name = "nexliox-eks-cluster-role-${var.environment}"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Service = "eks.amazonaws.com"
        }
      }
    ]
  })

  tags = {
    Name        = "nexliox-eks-cluster-role"
    Environment = var.environment
  }
}

resource "aws_iam_role_policy_attachment" "nexliox_eks_cluster_policy" {
  policy_arn = "arn:aws:iam::aws:policy/AmazonEKSClusterPolicy"
  role       = aws_iam_role.nexliox_eks_cluster_role.name
}

resource "aws_iam_role_policy_attachment" "nexliox_eks_service_policy" {
  policy_arn = "arn:aws:iam::aws:policy/AmazonEKSServicePolicy"
  role       = aws_iam_role.nexliox_eks_cluster_role.name
}

resource "aws_eks_cluster" "nexliox_eks" {
  name     = "nexliox-eks-${var.environment}"
  role_arn = aws_iam_role.nexliox_eks_cluster_role.arn

  vpc_config {
    subnet_ids = var.subnet_ids
  }

  tags = {
    Name        = "nexliox-eks"
    Environment = var.environment
  }

  depends_on = [
    aws_iam_role_policy_attachment.nexliox_eks_cluster_policy,
    aws_iam_role_policy_attachment.nexliox_eks_service_policy
  ]
}

resource "aws_iam_role" "nexliox_eks_node_role" {
  name = "nexliox-eks-node-role-${var.environment}"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Service = "ec2.amazonaws.com"
        }
      }
    ]
  })

  tags = {
    Name        = "nexliox-eks-node-role"
    Environment = var.environment
  }
}

resource "aws_iam_role_policy_attachment" "nexliox_eks_worker_node_policy" {
  policy_arn = "arn:aws:iam::aws:policy/AmazonEKSWorkerNodePolicy"
  role       = aws_iam_role.nexliox_eks_node_role.name
}

resource "aws_iam_role_policy_attachment" "nexliox_eks_cni_policy" {
  policy_arn = "arn:aws:iam::aws:policy/AmazonEKS_CNI_Policy"
  role       = aws_iam_role.nexliox_eks_node_role.name
}

resource "aws_iam_role_policy_attachment" "nexliox_ec2_container_registry_readonly" {
  policy_arn = "arn:aws:iam::aws:policy/AmazonEC2ContainerRegistryReadOnly"
  role       = aws_iam_role.nexliox_eks_node_role.name
}

resource "aws_eks_node_group" "nexliox_eks_node_group" {
  cluster_name    = aws_eks_cluster.nexliox_eks.name
  node_group_name = "nexliox-eks-node-group-${var.environment}"
  node_role_arn   = aws_iam_role.nexliox_eks_node_role.arn
  subnet_ids      = var.subnet_ids

  scaling_config {
    desired_size = var.desired_size
    max_size     = var.max_size
    min_size     = var.min_size
  }

  instance_types = var.instance_types

  tags = {
    Name        = "nexliox-eks-node-group"
    Environment = var.environment
  }

  depends_on = [
    aws_iam_role_policy_attachment.nexliox_eks_worker_node_policy,
    aws_iam_role_policy_attachment.nexliox_eks_cni_policy,
    aws_iam_role_policy_attachment.nexliox_ec2_container_registry_readonly
  ]
}