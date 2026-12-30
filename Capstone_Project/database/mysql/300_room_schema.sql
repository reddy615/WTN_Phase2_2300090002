USE doctorsfarms_room;

CREATE TABLE IF NOT EXISTS room_categories (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    hotel_id BIGINT UNSIGNED NOT NULL,
    name VARCHAR(150) NOT NULL,
    description TEXT NULL,
    capacity INT UNSIGNED NOT NULL,
    base_rate DECIMAL(12,2) NOT NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT uk_category_hotel_name UNIQUE (hotel_id, name),
    CONSTRAINT chk_category_capacity CHECK (capacity >= 1),
    CONSTRAINT chk_category_rate CHECK (base_rate >= 0.01),
    INDEX idx_category_hotel (hotel_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS rooms (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    category_id BIGINT UNSIGNED NOT NULL,
    room_number VARCHAR(100) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT uk_room_category_number UNIQUE (category_id, room_number),
    CONSTRAINT fk_rooms_category FOREIGN KEY (category_id) REFERENCES room_categories(id),
    INDEX idx_rooms_category_active (category_id, active)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS room_availability (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    room_id BIGINT UNSIGNED NOT NULL,
    availability_date DATE NOT NULL,
    available_units INT UNSIGNED NOT NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT uk_room_availability_room_date UNIQUE (room_id, availability_date),
    CONSTRAINT fk_availability_room FOREIGN KEY (room_id) REFERENCES rooms(id),
    INDEX idx_availability_date_room (availability_date, room_id)
) ENGINE=InnoDB;
