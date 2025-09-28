-- MySQL dump 10.13  Distrib 8.0.41, for Win64 (x86_64)
--
-- Host: localhost    Database: sgal
-- ------------------------------------------------------
-- Server version	8.0.41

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
-- Table structure for table `ciclos_cultivo`
--

DROP TABLE IF EXISTS `ciclos_cultivo`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ciclos_cultivo` (
  `id_ciclo` varchar(50) NOT NULL,
  `nombre_ciclo` varchar(100) NOT NULL,
  `descripcion` text NOT NULL,
  `novedades` text,
  `fecha_plantacion` date NOT NULL,
  `fecha_cosecha` date NOT NULL,
  `estado` enum('Habilitado','Deshabilitado') NOT NULL,
  `fecha_creacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_ciclo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ciclos_cultivo`
--

LOCK TABLES `ciclos_cultivo` WRITE;
/*!40000 ALTER TABLE `ciclos_cultivo` DISABLE KEYS */;
INSERT INTO `ciclos_cultivo` VALUES ('1818181','jordangordo','nada','fwef','2025-04-03','2025-05-02','Habilitado','2025-04-23 03:11:08'),('2343','err','rqer','qer','2025-03-15','2025-03-29','Habilitado','2025-03-28 05:49:07'),('32424','rrrr','rerwr','wqf','2025-04-22','2025-05-10','Habilitado','2025-04-07 23:57:12'),('325','fadf','afdaf','sdfs','2025-03-01','2025-03-21','Habilitado','2025-03-28 05:48:15'),('3434','arroz','arroz','nada','2025-02-28','2025-04-05','Habilitado','2025-03-28 05:46:24'),('4545','patiño','5tt','ergeg','2025-04-23','2025-05-10','Habilitado','2025-04-01 18:38:45'),('454545454','parra','rfqfr','fffrf','2025-04-10','2025-05-09','Deshabilitado','2025-04-23 03:17:21'),('587575','err','rqer','qer','2025-03-01','2025-03-29','Habilitado','2025-03-28 05:49:49'),('665656565','fdsffsf','fdsfdsfds','ffasdadsf','2025-04-02','2025-05-02','Habilitado','2025-04-22 22:04:05'),('677676','lobooooooooo','erwgre','gerwg','2025-05-06','2025-05-17','Habilitado','2025-04-08 19:27:24'),('7567','manzana','nada nada','nada nada','2025-03-05','2025-03-28','Habilitado','2025-04-01 03:14:15'),('99999','coca','bgdg','geg','2025-05-03','2025-08-28','Habilitado','2025-04-08 19:01:17');
/*!40000 ALTER TABLE `ciclos_cultivo` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cultivos`
--

DROP TABLE IF EXISTS `cultivos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cultivos` (
  `id_cultivo` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  `descripcion` text NOT NULL,
  `fecha_plantacion` date NOT NULL,
  `fecha_cosecha` date NOT NULL,
  `tipo` enum('frutas','verduras','cereales','legumbres') NOT NULL,
  `clima_ideal` text,
  `tipo_suelo` text,
  `fecha_creacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_cultivo`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cultivos`
--

LOCK TABLES `cultivos` WRITE;
/*!40000 ALTER TABLE `cultivos` DISABLE KEYS */;
INSERT INTO `cultivos` VALUES (1,'perrota','4242','2025-04-10','2025-04-24','verduras','frio','melo','2025-04-01 18:17:08'),(2,'coco','3rf3r','2025-04-02','2025-04-08','frutas','f3f3','f3f3','2025-04-01 19:24:40'),(3,'PEREIRA','f4rf','2025-03-31','2025-04-19','legumbres','ff','f3f3','2025-04-01 19:39:02'),(4,'mora','nada','2025-04-01','2025-04-22','frutas','calor hasta la chimba','fino','2025-04-08 03:12:33'),(5,'fretgweg','gerwfwr','2025-04-09','2025-04-23','verduras','fwerf','fef','2025-04-08 05:10:57'),(6,'holafeffd','hrtt','2025-04-09','2025-05-09','legumbres','gtrg','geg','2025-04-08 19:26:46'),(7,'depor','nada','2025-04-14','2025-05-01','verduras','deeeded','lobo','2025-04-16 06:10:46'),(8,'brayan','nada','2025-04-02','2025-05-02','cereales','frfr','sdds','2025-04-22 18:57:08'),(9,'velasquez','nada','2025-04-03','2025-04-25','frutas','frio','nada','2025-04-22 19:01:06'),(10,'rthteg','gegwt','2025-04-11','2025-05-09','cereales','gegw','gwgr','2025-04-22 19:03:09'),(11,'pepepe','csc','2025-04-24','2025-05-09','cereales','sd','csa','2025-04-22 20:19:24'),(12,'tttttt','sdcdscv','2025-04-15','2025-05-03','cereales','vsv','vsv','2025-04-22 22:08:46'),(13,'papa','wrqrewr','2025-04-10','2025-05-03','frutas','rwrqr','ewrqr','2025-04-22 22:25:51'),(14,'jordan','nada','2025-04-02','2025-04-22','verduras','friio','fafff','2025-04-23 01:32:54');
/*!40000 ALTER TABLE `cultivos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `insumos`
--

DROP TABLE IF EXISTS `insumos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `insumos` (
  `id_insumo` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  `descripcion` text NOT NULL,
  `tipo` enum('fertilizante','pesticida','semilla','otro') NOT NULL,
  `fecha_adquisicion` date NOT NULL,
  `precio` decimal(10,2) NOT NULL,
  `stock_inicial` int NOT NULL,
  `proveedor` varchar(100) NOT NULL,
  `contacto_proveedor` varchar(100) NOT NULL,
  `observaciones` text,
  `fecha_creacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_insumo`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `insumos`
--

LOCK TABLES `insumos` WRITE;
/*!40000 ALTER TABLE `insumos` DISABLE KEYS */;
INSERT INTO `insumos` VALUES (1,'qeq','eqe','fertilizante','2025-04-05',13.00,132,'dwd','fasf','faf','2025-04-08 04:22:12'),(2,'Santi','santiphp','semilla','2025-04-19',55.11,2,'lopez','312443242','ninguna','2025-04-08 18:43:10'),(3,'sanchez','santi parolo','pesticida','2025-05-02',999.99,2,'santi','301342784','ninguna','2025-04-08 18:43:34'),(4,'banano','nadanda','pesticida','2025-04-17',2300.02,18,'jordi','nadie','nada','2025-04-22 18:31:42'),(5,'23412343','aD','fertilizante','2025-04-17',123.00,123123,'qdwdq','ddsdasd','daDS','2025-04-22 20:45:23'),(6,'papa','nada','semilla','2025-04-17',2000.00,3,'jordan','3014342','naad','2025-04-23 19:02:16');
/*!40000 ALTER TABLE `insumos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `producciones`
--

DROP TABLE IF EXISTS `producciones`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `producciones` (
  `id_produccion` varchar(20) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `cultivo_id` int NOT NULL,
  `fecha_inicio` date NOT NULL,
  `meta` decimal(10,2) NOT NULL,
  `responsable_general` varchar(100) DEFAULT NULL,
  `id_responsable` int NOT NULL,
  `id_ciclo` varchar(20) NOT NULL,
  `fecha_fin` date DEFAULT NULL,
  `inversion` decimal(10,2) NOT NULL,
  PRIMARY KEY (`id_produccion`),
  KEY `cultivo_id` (`cultivo_id`),
  KEY `fk_producciones_usuarios` (`id_responsable`),
  KEY `fk_producciones_ciclos` (`id_ciclo`),
  CONSTRAINT `fk_producciones_ciclos` FOREIGN KEY (`id_ciclo`) REFERENCES `ciclos_cultivo` (`id_ciclo`),
  CONSTRAINT `fk_producciones_usuarios` FOREIGN KEY (`id_responsable`) REFERENCES `usuario` (`id_usuario`),
  CONSTRAINT `producciones_ibfk_1` FOREIGN KEY (`cultivo_id`) REFERENCES `cultivos` (`id_cultivo`),
  CONSTRAINT `chk_fechas_produccion` CHECK ((`fecha_fin` >= `fecha_inicio`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `producciones`
--

LOCK TABLES `producciones` WRITE;
/*!40000 ALTER TABLE `producciones` DISABLE KEYS */;
INSERT INTO `producciones` VALUES ('PROD-24042025-0001','cocaina',4,'2025-04-24',1459.89,'jordan patiño',2,'4545','2025-05-10',1122.99);
/*!40000 ALTER TABLE `producciones` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sensores`
--

DROP TABLE IF EXISTS `sensores`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sensores` (
  `id_sensor` varchar(50) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `descripcion` text,
  `estado_conexion` varchar(50) DEFAULT NULL,
  `fecha_instalacion` date DEFAULT NULL,
  `imagen` varchar(255) DEFAULT NULL,
  `ubicacion` varchar(100) DEFAULT NULL,
  `tipo` enum('temperatura','humedad','presion','luz') NOT NULL,
  `fecha_creacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `conexion` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id_sensor`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sensores`
--

LOCK TABLES `sensores` WRITE;
/*!40000 ALTER TABLE `sensores` DISABLE KEYS */;
INSERT INTO `sensores` VALUES ('2323','agua','svsv','fino','2025-05-02','bayern2.jpg','pereira','humedad','2025-04-08 18:39:28',NULL),('234','agua','ninguna','activo','2025-04-03','cosas.png','colombia','temperatura','2025-04-23 18:14:22',NULL),('345534','camilo','fdsdsg','gdfgfsg','2025-04-18','cosas.png','campestre','presion','2025-04-23 02:57:19',NULL),('56','Pereira del alma mia','LBDL','conectado','2025-04-03','nueva_imagen.jpg','pereira','presion','2025-04-08 05:31:54',NULL),('567467','que mas','bgrbgrb','mantenimiento','2025-05-02','nueva_imagen.jpg','brgt','humedad','2025-04-08 18:52:49',NULL),('666','el gordo','nada','desconectado','2025-04-01','nueva_imagen.jpg','jit','luz','2025-04-08 05:36:56',NULL),('88888888888','valencia','fsfsf','gtggtg','2025-04-12','cosas.png','campestre','presion','2025-04-23 02:58:41',NULL),('8989','jordan patiño','feewefef','desconectado','2025-04-11','nueva_imagen.jpg','campestre','humedad','2025-04-23 02:55:01',NULL),('holaquemas','Sensor de Temperatura Ambiente','Sensor para medir la temperatura ambiente en el laboratorio.','activo','2025-05-15','sensor_temperatura.jpg','Laboratorio Principal','temperatura','2025-04-23 02:50:49',NULL),('TEMP-A123','Sensor de Temperatura Ambiente','Sensor para medir la temperatura ambiente en el laboratorio.','activo','2025-05-15','sensor_temperatura.jpg','Laboratorio Principal','temperatura','2025-04-23 02:09:39',NULL);
/*!40000 ALTER TABLE `sensores` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuario`
--

DROP TABLE IF EXISTS `usuario`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuario` (
  `id_usuario` int NOT NULL AUTO_INCREMENT,
  `rol` enum('Administrador','personal de apoyo','visitante') NOT NULL,
  `tipo_documento` enum('cedula de ciudadanía','tarjeta de identidad','cedula de extranjería','PEP','permiso por protección temporal') NOT NULL,
  `numero_documento` varchar(20) DEFAULT NULL,
  `nombre` varchar(50) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `confirmacion_correo` varchar(100) DEFAULT NULL,
  `contraseña` varchar(100) DEFAULT NULL,
  `numero_telefonico` varchar(20) DEFAULT NULL,
  `estado` enum('habilitado','deshabilitado') NOT NULL,
  PRIMARY KEY (`id_usuario`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuario`
--

LOCK TABLES `usuario` WRITE;
/*!40000 ALTER TABLE `usuario` DISABLE KEYS */;
INSERT INTO `usuario` VALUES (1,'personal de apoyo','cedula de ciudadanía','2323232323','Darwin','Darwin@gmail.com',NULL,'lobo','342442342','habilitado'),(2,'Administrador','cedula de ciudadanía','4545454545','jordan patiño','jordan@gmail.com',NULL,'Samy','3012641861','deshabilitado'),(3,'visitante','tarjeta de identidad','11114564','Parra','parra@gmail.com',NULL,'Tetero34*','3106254497','habilitado'),(4,'personal de apoyo','cedula de ciudadanía','4444444','jaime','jaime@gmail.com',NULL,'jaime','312456445','habilitado'),(5,'visitante','cedula de ciudadanía','34343434656','darwin','darwin@gmail.com',NULL,'darwin123','3145655343','habilitado'),(6,'personal de apoyo','tarjeta de identidad','788787878','lucas','lucas@gmail.com',NULL,'3434','310534342','habilitado'),(7,'personal de apoyo','cedula de ciudadanía','5675767476','jose','jose@gmail.com',NULL,'jose123','343534324','habilitado'),(8,'visitante','cedula de ciudadanía','768698967','yuber','yuber@gmail.com',NULL,'yuber123','54663535','habilitado');
/*!40000 ALTER TABLE `usuario` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-04-24  0:29:59
