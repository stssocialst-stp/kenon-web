#!/bin/bash
set -e

if [ -f "/conf/openimis.conf" ]; then
  if [ ! -f "/etc/letsencrypt/live/${NEW_OPENIMIS_HOST}/fullchain.pem" ]; then
    mkdir -p "/etc/letsencrypt/live/${NEW_OPENIMIS_HOST}"
    echo "copying fallback certificates to /etc/letsencrypt/live/${NEW_OPENIMIS_HOST}/"
    cp -a /etc/nginx/ssl/live/host/. "/etc/letsencrypt/live/${NEW_OPENIMIS_HOST}/"
  fi

  REF=$(date +'%m%d%Y%p')
  [[ "${FORCE_RELOAD}" -eq 1 ]] && REDIRECT_TAIL="&${REF}" || REDIRECT_TAIL=''
  rm -f /etc/nginx/conf.d/openIMIS.confs /etc/nginx/conf.d/default.conf

  VARS_TO_REPLACE="$(printenv | grep -Eo "^([A-Z_]*)" | xargs -I % echo \$\{%\}, | xargs)"
  echo "replacing ENV vars in openIMIS.conf"
  envsubst "\${REDIRECT_TAIL}, ${VARS_TO_REPLACE::-1}" < /conf/openimis.conf > /etc/nginx/conf.d/openIMIS.conf

  if [ -d '/conf/locations' ]; then
    echo "loading location configs into openIMIS.conf"
    mkdir -p /etc/nginx/conf.d/locations /etc/nginx/conf.d/variables
    rm -f /etc/nginx/conf.d/locations/*
    cp /conf/variables/var.conf /etc/nginx/conf.d/variables/var.conf
    multiline_content="#include the configuration use in the loc files\ninclude conf.d/variables/var.conf;\n# include the loc files\ninclude conf.d/locations/*.loc;"
    sed -i "s|###INCLUDE_PLACEHOLDER###|${multiline_content}|g" /etc/nginx/conf.d/openIMIS.conf
    for file in /conf/locations/*; do
      [ -f "$file" ] || continue
      filename=$(basename "$file")
      echo "${file} saved in /etc/nginx/conf.d/locations/$filename"
      envsubst "${VARS_TO_REPLACE::-1}" < "$file" > "/etc/nginx/conf.d/locations/$filename"
    done
  fi
fi

echo "Hosting Kenon Web on https://${NEW_OPENIMIS_HOST}/${PUBLIC_URL}/"
exec "$@"
