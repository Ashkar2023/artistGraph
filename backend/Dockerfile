FROM php:8.2-fpm

RUN apt-get update && apt-get install -y \
    libssl-dev \
    pkg-config \
    unzip \
    git \
    && rm -rf /var/lib/apt/lists/*

RUN pecl install mongodb \
    && docker-php-ext-enable mongodb

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

RUN mkdir -p /data

ADD Artists.csv /data/

WORKDIR /var/www/html

COPY composer.json composer.lock ./

COPY . /var/www/html/

RUN composer install --no-dev --optimize-autoloader