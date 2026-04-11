FROM ubuntu:24.04

RUN DEBIAN_FRONTEND=noninteract apt-get update && \
DEBIAN_FRONTEND=noninteractive apt-get -y dist-upgrade && \
DEBIAN_FRONTEND=noninteractive apt-get -yq install sudo bash net-tools postgresql postgresql-contrib && \
useradd -ms /bin/bash student

RUN usermod -aG sudo student

EXPOSE 5432
USER postgres
ENTRYPOINT ["/usr/lib/postgresql/16/bin/postgres", "-D", "/var/lib/postgresql/16/main", "-c", "config_file=/etc/postgresql/16/main/postgresql.conf"]
