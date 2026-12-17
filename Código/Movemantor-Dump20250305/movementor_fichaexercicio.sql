-- MySQL dump 10.13  Distrib 8.0.41, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: movementor
-- ------------------------------------------------------
-- Server version	5.5.5-10.4.32-MariaDB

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
-- Table structure for table `fichaexercicio`
--

DROP TABLE IF EXISTS `fichaexercicio`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `fichaexercicio` (
  `IDFicha` int(11) NOT NULL,
  `IDExercicio` int(11) NOT NULL,
  `Series` int(11) NOT NULL,
  `Repeticoes` int(11) DEFAULT NULL,
  `Tempo` time DEFAULT NULL,
  PRIMARY KEY (`IDFicha`,`IDExercicio`),
  KEY `IDExercicio` (`IDExercicio`),
  CONSTRAINT `Fichaexercicio_ibfk_1` FOREIGN KEY (`IDFicha`) REFERENCES `ficha` (`IDFicha`),
  CONSTRAINT `Fichaexercicio_ibfk_2` FOREIGN KEY (`IDExercicio`) REFERENCES `exercicio` (`IDExercicio`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `fichaexercicio`
--

LOCK TABLES `fichaexercicio` WRITE;
/*!40000 ALTER TABLE `fichaexercicio` DISABLE KEYS */;
INSERT INTO `fichaexercicio` VALUES (1,12,3,12,NULL),(1,18,3,20,NULL),(2,13,3,15,NULL),(18,16,3,NULL,'00:05:00'),(19,12,1,1,NULL),(20,12,2,5,NULL),(20,30,3,10,NULL),(21,13,3,10,NULL),(21,18,3,10,NULL),(21,20,3,10,NULL),(22,12,10,3,NULL),(22,19,10,3,NULL),(22,20,10,3,NULL),(23,13,3,12,NULL),(23,18,3,NULL,'00:01:00'),(23,21,3,12,NULL),(23,30,3,12,NULL),(23,31,3,12,NULL);
/*!40000 ALTER TABLE `fichaexercicio` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-03-05 15:44:09
