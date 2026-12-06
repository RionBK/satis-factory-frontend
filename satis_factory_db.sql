-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 06-12-2026 a las 05:34:56
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `satis_factory_db`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `boletas`
--

CREATE TABLE `boletas` (
  `id` bigint(20) NOT NULL,
  `fecha` datetime(6) DEFAULT NULL,
  `total` double NOT NULL,
  `usuario_id` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `boletas`
--

INSERT INTO `boletas` (`id`, `fecha`, `total`, `usuario_id`) VALUES
(1, '2026-11-29 03:20:21.000000', 45990, 4),
(2, '2026-12-03 18:03:14.000000', 89990, 4),
(3, '2026-12-03 20:40:22.000000', 89990, 4);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `categorias`
--

CREATE TABLE `categorias` (
  `id` bigint(20) NOT NULL,
  `descripcion` varchar(255) DEFAULT NULL,
  `nombre` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `detalle_boleta`
--

CREATE TABLE `detalle_boleta` (
  `id` bigint(20) NOT NULL,
  `cantidad` int(11) NOT NULL,
  `precio_unitario` double NOT NULL,
  `boleta_id` bigint(20) NOT NULL,
  `producto_id` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `detalle_boleta`
--

INSERT INTO `detalle_boleta` (`id`, `cantidad`, `precio_unitario`, `boleta_id`, `producto_id`) VALUES
(1, 1, 45990, 1, 2),
(2, 1, 89990, 2, 1),
(3, 1, 89990, 3, 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `productos`
--

CREATE TABLE `productos` (
  `id` bigint(20) NOT NULL,
  `codigo` varchar(20) NOT NULL,
  `nombre` varchar(255) DEFAULT NULL,
  `categoria` varchar(255) DEFAULT NULL,
  `precio` double DEFAULT NULL,
  `imagen` varchar(255) DEFAULT NULL,
  `descripcion` varchar(500) DEFAULT NULL,
  `categoria_id` bigint(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `productos`
--

INSERT INTO `productos` (`id`, `codigo`, `nombre`, `categoria`, `precio`, `imagen`, `descripcion`, `categoria_id`) VALUES
(1, 'PROD-001', 'Teclado Mecánico RGB Hall Effect', 'Periféricos', 89990, 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=500&q=80', NULL, NULL),
(2, 'PROD-002', 'Mouse Wireless Ultralight 4K', 'Periféricos', 45990, 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=500&q=80', NULL, NULL),
(3, 'PROD-003', 'Monitor Gaming 27 165Hz QHD', 'Monitores', 229990, 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500&q=80', NULL, NULL),
(4, 'PROD-004', 'DAC & Amplificador a Tubos Hi-Fi', 'Audio', 149990, 'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=500&q=80', NULL, NULL),
(5, 'PROD-005', 'Auriculares Abiertos Audiófilo 50mm', 'Audio', 119990, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80', NULL, NULL),
(6, 'PROD-006', 'Monitor Ultrawide 34 Curved 144Hz', 'Monitores', 389990, 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=500&q=80', NULL, NULL),
(7, 'PROD-007', 'Mousepad XL Micro-Texturizado RGB', 'Periféricos', 19990, 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=500&q=80', NULL, NULL),
(8, 'PROD-008', 'Micrófono Estudio XLR Cardioide', 'Audio', 79990, 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500&q=80', NULL, NULL),
(9, 'PROD-009', 'Escalador Vídeo Analógico retro-RGB', 'Componentes', 64990, 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=500&q=80', NULL, NULL);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--
-- Error leyendo la estructura de la tabla satis_factory_db.usuarios: #1932 - Table &#039;satis_factory_db.usuarios&#039; doesn&#039;t exist in engine
-- Error leyendo datos de la tabla satis_factory_db.usuarios: #1064 - Algo está equivocado en su sintax cerca &#039;FROM `satis_factory_db`.`usuarios`&#039; en la linea 1

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `boletas`
--
ALTER TABLE `boletas`
  ADD PRIMARY KEY (`id`),
  ADD KEY `FKsmgrkynp0wq7fqnbqbwgfsony` (`usuario_id`);

--
-- Indices de la tabla `categorias`
--
ALTER TABLE `categorias`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `UKqcog8b7hps1hioi9onqwjdt6y` (`nombre`);

--
-- Indices de la tabla `detalle_boleta`
--
ALTER TABLE `detalle_boleta`
  ADD PRIMARY KEY (`id`),
  ADD KEY `FKbqnyeybf0ll0otva5x0nmhnqb` (`boleta_id`),
  ADD KEY `FK8k5w29tceuw1ast5x498f32cf` (`producto_id`);

--
-- Indices de la tabla `productos`
--
ALTER TABLE `productos`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `codigo` (`codigo`),
  ADD KEY `FK2fwq10nwymfv7fumctxt9vpgb` (`categoria_id`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `boletas`
--
ALTER TABLE `boletas`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `categorias`
--
ALTER TABLE `categorias`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `detalle_boleta`
--
ALTER TABLE `detalle_boleta`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `productos`
--
ALTER TABLE `productos`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `boletas`
--
ALTER TABLE `boletas`
  ADD CONSTRAINT `FKsmgrkynp0wq7fqnbqbwgfsony` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`);

--
-- Filtros para la tabla `detalle_boleta`
--
ALTER TABLE `detalle_boleta`
  ADD CONSTRAINT `FK8k5w29tceuw1ast5x498f32cf` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`),
  ADD CONSTRAINT `FKbqnyeybf0ll0otva5x0nmhnqb` FOREIGN KEY (`boleta_id`) REFERENCES `boletas` (`id`);

--
-- Filtros para la tabla `productos`
--
ALTER TABLE `productos`
  ADD CONSTRAINT `FK2fwq10nwymfv7fumctxt9vpgb` FOREIGN KEY (`categoria_id`) REFERENCES `categorias` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
