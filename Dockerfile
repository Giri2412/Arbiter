FROM nginx:alpine
LABEL org.opencontainers.image.source="https://github.com/Giri2412/Arbiter"
COPY nginx.conf /etc/nginx/nginx.conf
COPY index.html studio.js qr.js /srv/offcut/
USER nginx
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=3s --start-period=3s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
ENTRYPOINT ["nginx", "-g", "daemon off;"]
