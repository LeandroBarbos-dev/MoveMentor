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
-- Table structure for table `corrida`
--

DROP TABLE IF EXISTS `corrida`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `corrida` (
  `IDCorrida` int(11) NOT NULL AUTO_INCREMENT,
  `IDUsuario` int(11) NOT NULL,
  `Distancia` decimal(5,2) NOT NULL,
  `Tempo` time NOT NULL,
  `DataRealizada` date NOT NULL,
  `Calorias` int(11) NOT NULL,
  `Descricao` varchar(250) NOT NULL,
  `Flag` tinyint(4) NOT NULL,
  PRIMARY KEY (`IDCorrida`),
  KEY `IDUsuario` (`IDUsuario`),
  CONSTRAINT `Corrida_ibfk_1` FOREIGN KEY (`IDUsuario`) REFERENCES `usuario` (`IDUsuario`)
) ENGINE=InnoDB AUTO_INCREMENT=40 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `corrida`
--

LOCK TABLES `corrida` WRITE;
/*!40000 ALTER TABLE `corrida` DISABLE KEYS */;
INSERT INTO `corrida` VALUES (1,1,3.00,'00:30:00','2025-02-07',395,'Corrida na Pedra',1),(2,2,4.00,'00:30:00','2025-02-07',395,'Corrida para Pedra',0),(3,2,5.00,'00:40:00','2025-02-07',395,'Corrida na praia',0),(4,1,0.00,'00:00:10','2025-02-07',123,'asdf',0),(5,1,0.00,'00:00:27','2025-02-07',123,'teste',0),(6,1,0.00,'00:00:14','2025-02-07',123,'sdfds',0),(7,1,0.00,'00:00:25','2025-02-07',123,'fg',0),(8,1,0.00,'00:00:31','2025-02-07',123,'ppp',0),(9,1,0.00,'00:00:31','2025-02-07',123,'vamola',0),(10,1,0.00,'00:00:31','2025-02-07',123,'agoravai',0),(11,1,0.00,'00:00:31','2025-02-07',123,'agoravai2',0),(12,1,0.00,'00:00:31','2025-02-07',123,'teste',0),(13,1,0.00,'00:00:31','2025-02-07',123,'teste2',0),(14,1,0.00,'00:00:32','2025-02-07',123,'teste1',0),(15,1,0.00,'00:00:39','2025-02-07',123,'corridaaaaa',0),(16,1,0.00,'00:00:29','2025-02-07',123,'isso ai',0),(17,1,0.00,'00:01:20','2025-02-07',123,'celular',0),(18,1,0.00,'00:01:00','2025-02-07',123,'aprimorado',0),(19,1,0.00,'00:01:49','2025-02-07',123,'kyufgthjyugv',0),(20,1,0.00,'00:00:21','2025-02-13',123,'asdddddaa',0),(21,1,0.00,'00:00:02','2025-02-13',123,'oçlkç',0),(22,1,0.00,'00:00:29','2025-02-13',123,'corridaTesteGabriel',0),(23,1,0.00,'00:00:08','2025-02-13',123,'corridaTesteComGpsLigado',0),(24,1,0.00,'00:00:08','2025-02-13',123,'k',0),(25,1,0.00,'00:00:04','2025-02-13',123,'ahah',0),(26,1,0.00,'00:00:44','2025-02-13',123,'874854',0),(27,1,0.00,'00:00:09','2025-02-13',123,'888888888888',0),(28,1,0.00,'00:00:47','2025-02-19',123,'Tste de quarta',0),(29,1,0.00,'00:00:40','2025-02-19',123,'go to the top',0),(30,1,7.74,'00:25:17','2025-02-23',123,'sitio farrancho',1),(31,1,0.00,'00:00:14','2025-02-24',123,'segunda fera',0),(32,1,0.00,'00:01:20','2025-02-24',123,'ZXzcvdxc',0),(33,1,0.00,'00:00:21','2025-02-24',123,'seg',0),(34,1,0.00,'00:00:51','2025-02-24',123,'anoite',0),(35,2,0.01,'00:00:25','2025-02-25',123,'teste do app',1),(36,2,1.10,'00:06:36','2025-02-25',123,'corrida perto de casa',1),(37,1,0.02,'00:00:18','2025-02-25',123,'gihi',1),(38,1,0.39,'00:07:40','2025-03-01',123,'casa jao',1),(39,1,0.00,'00:00:17','2025-03-04',123,'corrida exemplo',1);
/*!40000 ALTER TABLE `corrida` ENABLE KEYS */;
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
