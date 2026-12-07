---
internalName: "010"
title: "Common AWS Services Explained"
description: "A practical introduction to popular AWS services and how they fit together in a real application."
pubDate: "November 08 2026"
heroImage: "/aws-document-processing.svg"
tags: ["SWE", "AWS", "Cloud", "System Design", "Beginner"]
---

Amazon Web Services is a collection of managed building blocks. The useful goal is not memorizing its catalog; it is recognizing which service owns which responsibility and choosing the simplest combination that fits a problem.

## Compute, Storage, and Data

EC2 provides configurable virtual servers. Lambda runs short, event-driven functions without managing servers. ECS and Fargate run containerized applications. For files such as uploads and backups, S3 is object storage. RDS manages relational databases such as PostgreSQL, while DynamoDB provides managed key-value and document storage for predictable access patterns.

## Networking and Operations

Route 53 maps a domain to an endpoint. CloudFront caches content close to users. An Application Load Balancer distributes HTTP traffic across healthy application instances. IAM controls identities and permissions; CloudWatch collects metrics, logs, and alarms. Secrets Manager keeps credentials out of source code and deployment configuration.

## A Small Document App

An application could send a request through API Gateway to Lambda, store an uploaded document in S3, and write its processing state to DynamoDB. An SQS queue can hand long-running extraction work to a worker. CloudWatch then helps answer whether messages are backing up or a worker is failing.

![Simplified AWS architecture for an AI document processing application](/aws-document-processing.svg)

Each service adds operational cost and a new failure mode. Start with the fewest services that meet the need, then add queues, containers, caching, or more specialized infrastructure when the workload makes the tradeoff worthwhile.
