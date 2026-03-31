#!/bin/bash

mkdir -p public_temp && docker run -u "$(id -u):$(id -g)" --name zola  --rm -v /data/wwwroot/DOMAIN:/app --workdir /app balthek/zola:0.14.0 build --output-dir ./public_temp && rm -rf ./public && mv ./public_temp ./public
