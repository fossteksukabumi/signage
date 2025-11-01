-- MySQL dump 10.13  Distrib 8.0.40, for Win64 (x86_64)
--
-- Host: localhost    Database: plndurikosambi
-- ------------------------------------------------------
-- Server version	8.0.40

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `audit_log`
--

DROP TABLE IF EXISTS `audit_log`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit_log` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `action` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `target_table` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `target_id` int DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `audit_log_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `audit_log`
--

LOCK TABLES `audit_log` WRITE;
/*!40000 ALTER TABLE `audit_log` DISABLE KEYS */;
/*!40000 ALTER TABLE `audit_log` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `contents`
--

DROP TABLE IF EXISTS `contents`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `contents` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `type` enum('image','video','audio','livestream','data','document') COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_url` varchar(1024) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `external_url` varchar(1024) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `duration` int DEFAULT '10',
  `uploader_id` int NOT NULL,
  `org_unit_id` int NOT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  `play_once` tinyint(1) DEFAULT '0',
  `is_played` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `fk_contents_uploader` (`uploader_id`),
  KEY `idx_contents_orgunit` (`org_unit_id`),
  KEY `idx_contents_type` (`type`),
  CONSTRAINT `fk_contents_orgunit` FOREIGN KEY (`org_unit_id`) REFERENCES `org_units` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_contents_uploader` FOREIGN KEY (`uploader_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=28 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `contents`
--

LOCK TABLES `contents` WRITE;
/*!40000 ALTER TABLE `contents` DISABLE KEYS */;
INSERT INTO `contents` VALUES (5,'C',NULL,'image','/uploads/1761206178534_ChatGPT Image Oct 14, 2025, 07_16_24 PM.png',NULL,15,51,1,1,'2025-10-23 07:56:18','2025-10-30 17:31:29',0,0),(9,'UPT',NULL,'data',NULL,'https://lookerstudio.google.com/embed/reporting/04ac00e0-46be-4181-b28d-a0012abc5866/page/p_q6uznuq6td',10,54,7,1,'2025-10-29 16:46:35',NULL,0,0),(10,'a',NULL,'image','/uploads/1761756465649_WhatsApp Image 2025-10-26 at 14.40.03_901543ce.jpg',NULL,10,54,7,1,'2025-10-29 16:47:45',NULL,0,0),(24,'VV',NULL,'image','/uploads/1761833401592_Hero.jpg',NULL,10,51,1,1,'2025-10-30 14:10:01',NULL,1,0),(26,'qq',NULL,'image','/uploads/1761842355687_Hero.jpg',NULL,30,51,1,1,'2025-10-30 16:39:15',NULL,0,0);
/*!40000 ALTER TABLE `contents` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `device_status`
--

DROP TABLE IF EXISTS `device_status`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `device_status` (
  `id` int NOT NULL AUTO_INCREMENT,
  `device_id` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `device_name` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `org_unit_id` int NOT NULL,
  `created_by` int DEFAULT NULL,
  `last_seen` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `status` enum('online','offline','idle') COLLATE utf8mb4_unicode_ci DEFAULT 'offline',
  `current_content_id` int DEFAULT NULL,
  `current_position_seconds` int DEFAULT '0',
  `metadata` json DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `device_id` (`device_id`),
  KEY `fk_device_current_content` (`current_content_id`),
  KEY `idx_device_org` (`org_unit_id`),
  KEY `idx_device_status` (`status`),
  KEY `fk_device_user` (`created_by`),
  CONSTRAINT `fk_device_current_content` FOREIGN KEY (`current_content_id`) REFERENCES `contents` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_device_org` FOREIGN KEY (`org_unit_id`) REFERENCES `org_units` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_device_user` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=28 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `device_status`
--

LOCK TABLES `device_status` WRITE;
/*!40000 ALTER TABLE `device_status` DISABLE KEYS */;
INSERT INTO `device_status` VALUES (14,'1','Lokasi 1',1,51,'2025-11-01 14:39:55','idle',NULL,0,NULL,'2025-10-21 01:59:20','2025-11-01 14:39:55'),(15,'2','Lokasi 2',2,51,'2025-10-29 16:54:08','offline',NULL,0,NULL,'2025-10-21 18:24:17','2025-10-29 16:54:08'),(27,'7','SmartTV12',7,54,'2025-11-01 08:27:32','offline',NULL,0,NULL,'2025-10-29 17:37:07','2025-11-01 08:27:32');
/*!40000 ALTER TABLE `device_status` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `org_units`
--

DROP TABLE IF EXISTS `org_units`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `org_units` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `code` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `parent_id` int DEFAULT NULL,
  `metadata` json DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_org_parent` (`parent_id`),
  CONSTRAINT `fk_org_parent` FOREIGN KEY (`parent_id`) REFERENCES `org_units` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `org_units`
--

LOCK TABLES `org_units` WRITE;
/*!40000 ALTER TABLE `org_units` DISABLE KEYS */;
INSERT INTO `org_units` VALUES (1,'Pusat','ORG-PST',NULL,NULL,'2025-10-18 09:32:33',NULL),(2,'Wilayah Jakarta','ORG-WIL-JKT',1,NULL,'2025-10-18 09:32:33',NULL),(3,'Kantor Induk Banten','ORG-KI-BTN',2,NULL,'2025-10-18 09:32:33',NULL),(4,'Unit Durikosambi','ORG-UNIT-DRK',3,NULL,'2025-10-18 09:32:33',NULL),(7,'Test','Test-12',4,NULL,'2025-10-29 16:39:25',NULL);
/*!40000 ALTER TABLE `org_units` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `proof_of_play`
--

DROP TABLE IF EXISTS `proof_of_play`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `proof_of_play` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `device_id` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `content_id` int NOT NULL,
  `started_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ended_at` timestamp NULL DEFAULT NULL,
  `duration_played` int DEFAULT NULL,
  `extra` json DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_pop_device` (`device_id`),
  KEY `idx_pop_content` (`content_id`),
  CONSTRAINT `fk_pop_content` FOREIGN KEY (`content_id`) REFERENCES `contents` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_pop_device` FOREIGN KEY (`device_id`) REFERENCES `device_status` (`device_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `proof_of_play`
--

LOCK TABLES `proof_of_play` WRITE;
/*!40000 ALTER TABLE `proof_of_play` DISABLE KEYS */;
/*!40000 ALTER TABLE `proof_of_play` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `schedule`
--

DROP TABLE IF EXISTS `schedule`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `schedule` (
  `id` int NOT NULL AUTO_INCREMENT,
  `content_id` int NOT NULL,
  `target_org_unit_id` int NOT NULL,
  `recurrence_type` enum('none','daily','weekly','monthly') COLLATE utf8mb4_unicode_ci DEFAULT 'none',
  `recurrence_rule` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `start_time` datetime NOT NULL,
  `end_time` datetime DEFAULT NULL,
  `force_flag` tinyint(1) DEFAULT '0',
  `created_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  `start_date` datetime DEFAULT NULL,
  `duration_value` int DEFAULT '0',
  `duration_unit` enum('seconds','minutes','hours','days') COLLATE utf8mb4_unicode_ci DEFAULT 'minutes',
  PRIMARY KEY (`id`),
  KEY `fk_schedule_content` (`content_id`),
  KEY `fk_schedule_creator` (`created_by`),
  KEY `idx_schedule_target` (`target_org_unit_id`),
  KEY `idx_schedule_times` (`start_time`,`end_time`),
  CONSTRAINT `fk_schedule_content` FOREIGN KEY (`content_id`) REFERENCES `contents` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_schedule_creator` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_schedule_org` FOREIGN KEY (`target_org_unit_id`) REFERENCES `org_units` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=262 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `schedule`
--

LOCK TABLES `schedule` WRITE;
/*!40000 ALTER TABLE `schedule` DISABLE KEYS */;
/*!40000 ALTER TABLE `schedule` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `schedule_play_log`
--

DROP TABLE IF EXISTS `schedule_play_log`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `schedule_play_log` (
  `id` int NOT NULL AUTO_INCREMENT,
  `schedule_id` int NOT NULL,
  `device_id` varchar(50) DEFAULT NULL,
  `played_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_schedule_id` (`schedule_id`),
  KEY `idx_device_id` (`device_id`),
  CONSTRAINT `fk_playlog_schedule` FOREIGN KEY (`schedule_id`) REFERENCES `schedule` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=34 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `schedule_play_log`
--

LOCK TABLES `schedule_play_log` WRITE;
/*!40000 ALTER TABLE `schedule_play_log` DISABLE KEYS */;
/*!40000 ALTER TABLE `schedule_play_log` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `settings`
--

DROP TABLE IF EXISTS `settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `settings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `org_unit_id` int NOT NULL,
  `auto_slide` tinyint(1) DEFAULT '1',
  `transition_time` int DEFAULT '5000',
  `theme_color` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT '#23aae1',
  `show_controls` tinyint(1) DEFAULT '1',
  `volume_level` int DEFAULT '100',
  `updated_by` int DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `org_unit_id` (`org_unit_id`),
  KEY `updated_by` (`updated_by`),
  CONSTRAINT `settings_ibfk_1` FOREIGN KEY (`org_unit_id`) REFERENCES `org_units` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `settings_ibfk_2` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `settings`
--

LOCK TABLES `settings` WRITE;
/*!40000 ALTER TABLE `settings` DISABLE KEYS */;
/*!40000 ALTER TABLE `settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `full_name` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `role` enum('pusat','divisi','subdivisi','wilayah','kantor_induk','bagian','unit','cabang','subcabang','anak_cabang','viewer') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'viewer',
  `permissions` json DEFAULT NULL,
  `org_unit_id` int NOT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `last_login` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  KEY `fk_users_orgunit` (`org_unit_id`),
  CONSTRAINT `fk_users_orgunit` FOREIGN KEY (`org_unit_id`) REFERENCES `org_units` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=55 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (38,'wilayah_jakarta','$2b$10$dD/g29qcCqxzQEH1mL/gR.11yn5WwTFa/OXFV1k.DTviOsMqJmXaa','wilayah.jkt@pln.co.id','Admin Wilayah Jakarta','wilayah','{\"can_manage_unit\": true, \"can_view_reports\": true}',2,1,'2025-10-28 15:15:34','2025-10-18 08:59:46','2025-10-28 15:15:34'),(40,'unit_durikosambi','$2b$10$i5yBD7Vw3.aOxctSx2UDJeKyGgT3MjiQMdetVCiwVJWFoPkZSjhvy','unit.durikosambi@pln.co.id','Unit Durikosambi','unit','{\"can_view\": true, \"can_manage_device\": true}',4,1,'2025-10-18 08:59:46','2025-10-18 08:59:46','2025-10-18 09:20:44'),(51,'admin_pusat','$2b$10$i5yBD7Vw3.aOxctSx2UDJeKyGgT3MjiQMdetVCiwVJWFoPkZSjhvy','pusat@pln.co.id','Admin Pusat PLN','pusat','{\"can_manage_unit\": true, \"can_view_reports\": true}',1,1,'2025-11-01 08:19:59','2025-10-18 09:10:40','2025-11-01 08:19:59'),(54,'Testing1','$2b$10$dpEoSsxq44D.7Fh0hJALc.QQNi40CdxCYMMCfXuhDIlBvuwaLu6Iu','testing@gmail.com','Testing','cabang',NULL,7,1,'2025-10-30 04:26:13','2025-10-29 16:40:09','2025-10-30 04:26:13');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-11-01 21:39:58
