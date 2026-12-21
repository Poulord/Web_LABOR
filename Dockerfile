# Demo ALBOR 2026: sitio estático servido con nginx
#   docker build -t albor-web .
#   docker run --rm -p 8080:80 albor-web      → http://localhost:8080
FROM nginx:1.27-alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY web/ /usr/share/nginx/html/
RUN rm -f /usr/share/nginx/html/vercel.json /usr/share/nginx/html/_headers /usr/share/nginx/html/.nojekyll
EXPOSE 80
