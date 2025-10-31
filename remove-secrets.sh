#!/bin/bash
if [ -f "aws-env-config.txt" ]; then
  sed -i 's/AKIAY5WAMHR2VUFEONH4/your_aws_access_key_id_here/g' aws-env-config.txt
  sed -i 's/3c7Gc7rl4kJXCujtlwcnougjmpzV4dReljJx5syT/your_aws_secret_access_key_here/g' aws-env-config.txt
fi
if [ -f "setup-aws-credentials.sh" ]; then
  sed -i 's/AKIAY5WAMHR2VUFEONH4/your_aws_access_key_id_here/g' setup-aws-credentials.sh
  sed -i 's/3c7Gc7rl4kJXCujtlwcnougjmpzV4dReljJx5syT/your_aws_secret_access_key_here/g' setup-aws-credentials.sh
fi
if [ -f "CREDENTIAL_ISSUE_RESOLUTION.md" ]; then
  sed -i 's/AKIAY5WAMHR2VUFEONH4/your_aws_access_key_id_here/g' CREDENTIAL_ISSUE_RESOLUTION.md
  sed -i 's/3c7Gc7rl4kJXCujtlwcnougjmpzV4dReljJx5syT/your_aws_secret_access_key_here/g' CREDENTIAL_ISSUE_RESOLUTION.md
fi

