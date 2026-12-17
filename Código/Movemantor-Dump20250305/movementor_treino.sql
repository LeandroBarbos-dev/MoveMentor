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
-- Table structure for table `treino`
--

DROP TABLE IF EXISTS `treino`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `treino` (
  `IDTreino` int(11) NOT NULL AUTO_INCREMENT,
  `IDFicha` int(11) NOT NULL,
  `Descricao` text NOT NULL,
  `DataRealizada` date NOT NULL,
  `Flag` tinyint(1) NOT NULL,
  PRIMARY KEY (`IDTreino`),
  KEY `IDFicha` (`IDFicha`),
  CONSTRAINT `Treino_ibfk_1` FOREIGN KEY (`IDFicha`) REFERENCES `ficha` (`IDFicha`)
) ENGINE=InnoDB AUTO_INCREMENT=26 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `treino`
--

LOCK TABLES `treino` WRITE;
/*!40000 ALTER TABLE `treino` DISABLE KEYS */;
INSERT INTO `treino` VALUES (1,1,'Treino super de boa','2025-02-06',1),(2,5,'Treino tranquilo','2025-02-06',1),(3,5,'Outro dia tranquilo','2025-02-07',1),(4,1,'Treino hard','2025-02-06',0),(5,18,'treino 7','2025-02-16',0),(6,1,'aaaa','2025-02-16',0),(7,1,'Treino duo','2025-02-19',0),(8,2,'flexo','2025-02-19',0),(9,1,'asdffff','2025-02-19',0),(10,1,'opik','2025-02-19',0),(11,1,'uytyt','2025-02-19',0),(12,1,'qwqwqw','2025-02-19',0),(13,1,'asdasd','2025-02-19',0),(14,1,'fred','2025-02-19',0),(15,1,'ghnrf','2025-02-19',0),(16,2,'Treino relampago','2025-02-25',1),(17,1,'asddsa','2025-02-25',1),(18,19,'treino1','2025-02-25',1),(19,20,'treinoTeste','2025-02-25',1),(20,2,'ygfvh','2025-02-25',0),(21,20,'Treino','2025-02-25',1),(22,21,'treino1','2025-02-25',1),(23,1,'no','2025-02-25',1),(24,22,'treinoTeste1','2025-03-03',1),(25,23,'treino de terça feira','2025-03-04',1);
/*!40000 ALTER TABLE `treino` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-03-05 15:44:08
