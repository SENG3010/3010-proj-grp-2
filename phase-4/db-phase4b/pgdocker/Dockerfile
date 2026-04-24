FROM ubuntu:24.04

RUN mkdir -p /var/lib/apt/lists/partial && \
    apt-get update && \
    apt-get install -y locales postgresql postgresql-contrib

RUN locale-gen en_US.UTF-8
ENV LANG en_US.UTF-8
ENV LC_ALL en_US.UTF-8

USER postgres

RUN /etc/init.d/postgresql start && \
    psql --command "CREATE DATABASE dashboard;" && \
    psql --command "CREATE ROLE webuser1 WITH LOGIN SUPERUSER;"

COPY backup_phase4a.sql /tmp/restore.sql

EXPOSE 5432

CMD ["/usr/lib/postgresql/16/bin/postgres", "-D", "/var/lib/postgresql/16/main", "-c", "config_file=/etc/postgresql/16/main/postgresql.conf"]

