-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Nov 30, 2025 at 06:10 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `ecampus_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `announcements`
--

CREATE TABLE `announcements` (
  `id` varchar(20) NOT NULL,
  `title` varchar(255) NOT NULL,
  `content` text NOT NULL,
  `date` date NOT NULL,
  `archived` tinyint(1) DEFAULT 0,
  `created_by` varchar(20) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `announcements`
--

INSERT INTO `announcements` (`id`, `title`, `content`, `date`, `archived`, `created_by`, `created_at`) VALUES
('', 'Christmas Opening', 'To be held at ST QUAD', '2025-11-29', 0, '20051303', '2025-11-29 07:53:49'),
('A001', 'Midterm Exams Schedule', 'Midterm exams will be held from Oct 25-30.\n\nPlease check your respective department\'s bulletin for the specific room assignments.\n\nGood luck to all students!', '2025-10-20', 0, NULL, '2025-11-28 10:52:48'),
('A002', 'University Week', 'University Week celebrations will be from Nov 15-20. All classes are suspended during this period to allow students and faculty to participate in the events.', '2025-10-15', 0, NULL, '2025-11-28 10:52:48');

-- --------------------------------------------------------

--
-- Table structure for table `audit_logs`
--

CREATE TABLE `audit_logs` (
  `id` int(11) NOT NULL,
  `timestamp` datetime NOT NULL,
  `user_id` varchar(20) NOT NULL,
  `user_name` varchar(100) DEFAULT NULL,
  `user_role` varchar(20) DEFAULT NULL,
  `action` varchar(255) NOT NULL,
  `user_agent` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `audit_logs`
--

INSERT INTO `audit_logs` (`id`, `timestamp`, `user_id`, `user_name`, `user_role`, `action`, `user_agent`) VALUES
(4, '2025-11-29 15:42:37', '20051303', 'Admin User', 'admin', 'User logged in successfully', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36'),
(5, '2025-11-29 15:42:37', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36'),
(6, '2025-11-29 15:42:37', '20062011', 'Dr. Felnita Tan', 'faculty', 'User logged in successfully', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36'),
(7, '2025-11-29 15:42:37', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36'),
(8, '2025-11-29 15:42:37', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36'),
(9, '2025-11-29 15:45:12', '20051303', 'Admin User', 'admin', 'User logged in successfully', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36'),
(10, '2025-11-29 15:53:49', '20051303', 'Admin User', 'admin', 'Added announcement: Christmas Opening', NULL),
(11, '2025-11-29 15:55:16', '20051303', 'Admin User', 'admin', 'Added user: 202310009 (Fernandez Danielle D.) as student', NULL),
(12, '2025-11-29 15:55:40', '202310009', 'Fernandez Danielle D.', 'student', 'User logged in successfully', NULL),
(13, '2025-11-29 15:56:30', '20051303', 'Admin User', 'admin', 'User logged in successfully', NULL),
(14, '2025-11-29 16:02:36', '202310009', 'Fernandez Danielle D.', 'student', 'User logged in successfully', NULL),
(15, '2025-11-29 16:03:14', '20051303', 'Admin User', 'admin', 'User logged in successfully', NULL),
(16, '2025-11-29 16:24:38', '202310009', 'Fernandez Danielle D.', 'student', 'User logged in successfully', NULL),
(17, '2025-11-29 16:24:51', '20051303', 'Admin User', 'admin', 'User logged in successfully', NULL),
(18, '2025-11-29 16:25:42', '20051303', 'Admin User', 'admin', 'User logged in successfully', NULL),
(19, '2025-11-29 16:40:13', '20051303', 'Admin User', 'admin', 'Updated user: 202310009', NULL),
(20, '2025-11-29 16:41:49', '20051303', 'Admin User', 'admin', 'User logged in successfully', NULL),
(21, '2025-11-29 17:07:17', '20051303', 'Admin User', 'admin', 'Added campus news: Christmas Tree Opening', NULL),
(22, '2025-11-29 17:07:30', '20051303', 'Admin User', 'admin', 'Archived news item ID: 2', NULL),
(23, '2025-11-29 17:07:39', '20051303', 'Admin User', 'admin', 'Updated campus news: Christmas Tree Opening', NULL),
(24, '2025-11-29 17:07:45', '20051303', 'Admin User', 'admin', 'Updated campus news: Christmas Tree Opening', NULL),
(25, '2025-11-29 17:09:19', '202310009', 'Fernandez Danielle D.', 'student', 'User logged in successfully', NULL),
(26, '2025-11-29 17:22:40', '20051303', 'Admin User', 'admin', 'User logged in successfully', NULL),
(27, '2025-11-29 17:22:57', '20051303', 'Admin User', 'admin', 'Archived news item ID: 3', NULL),
(28, '2025-11-29 17:23:11', '20051303', 'Admin User', 'admin', 'Archived news item ID: 6', NULL),
(29, '2025-11-29 17:31:29', '20051303', 'Admin User', 'admin', 'Archived news item ID: 3', NULL),
(30, '2025-11-29 17:31:49', '20051303', 'Admin User', 'admin', 'Archived news item ID: 6', NULL),
(31, '2025-11-29 17:31:56', '20051303', 'Admin User', 'admin', 'Archived news item ID: 6', NULL),
(32, '2025-11-29 17:32:24', '20051303', 'Admin User', 'admin', 'Archived news item ID: 6', NULL),
(33, '2025-11-29 17:32:30', '20051303', 'Admin User', 'admin', 'Archived news item ID: 6', NULL),
(34, '2025-11-29 17:33:13', '20051303', 'Admin User', 'admin', 'Archived news item ID: 2', NULL),
(35, '2025-11-29 17:45:31', '20051303', 'Admin User', 'admin', 'Archived news item ID: 6', NULL),
(36, '2025-11-29 17:46:24', '20051303', 'Admin User', 'admin', 'User logged in successfully', NULL),
(37, '2025-11-29 17:46:41', '20051303', 'Admin User', 'admin', 'User logged in successfully', NULL),
(38, '2025-11-29 17:55:31', '20051303', 'Admin User', 'admin', 'Archived news item ID: 6', NULL),
(39, '2025-11-29 18:00:50', '20051303', 'Admin User', 'admin', 'Archived news item ID: 6', NULL),
(40, '2025-11-29 18:01:01', '20051303', 'Admin User', 'admin', 'Archived news item ID: 6', NULL),
(41, '2025-11-29 18:02:10', '20051303', 'Admin User', 'admin', 'Archived news item ID: 6', NULL),
(42, '2025-11-29 18:02:15', '20051303', 'Admin User', 'admin', 'Archived news item ID: 6', NULL),
(43, '2025-11-29 18:04:53', '20051303', 'Admin User', 'admin', 'Archived news item ID: 6', NULL),
(44, '2025-11-29 18:05:49', '20051303', 'Admin User', 'admin', 'Archived news item ID: 6', NULL),
(45, '2025-11-29 18:07:05', '20051303', 'Admin User', 'admin', 'Archived news item ID: 6', NULL),
(46, '2025-11-29 18:12:49', '20051303', 'Admin User', 'admin', 'Archived news item ID: 6', NULL),
(47, '2025-11-29 18:13:54', '20051303', 'Admin User', 'admin', 'Archived news item ID: 6', NULL),
(48, '2025-11-29 18:18:17', '20051303', 'Admin User', 'admin', 'Archived news item ID: 2', NULL),
(49, '2025-11-29 18:32:35', '20051303', 'Admin User', 'admin', 'Archived news item ID: 6', NULL),
(50, '2025-11-29 18:32:40', '20051303', 'Admin User', 'admin', 'Archived news item ID: 6', NULL),
(51, '2025-11-29 18:32:58', '20051303', 'Admin User', 'admin', 'Archived news item ID: 6', NULL),
(52, '2025-11-29 18:33:53', '20051303', 'Admin User', 'admin', 'Archived news item ID: 6', NULL),
(53, '2025-11-29 18:35:53', '20051303', 'Admin User', 'admin', 'Archived news item ID: 6', NULL),
(54, '2025-11-29 18:36:04', '20051303', 'Admin User', 'admin', 'Archived news item ID: 6', NULL),
(55, '2025-11-29 18:36:32', '20051303', 'Admin User', 'admin', 'Archived news item ID: 6', NULL),
(56, '2025-11-29 18:38:46', '20051303', 'Admin User', 'admin', 'Archived news item ID: 6', NULL),
(57, '2025-11-29 18:39:18', '20051303', 'Admin User', 'admin', 'Archived news item ID: 6', NULL),
(58, '2025-11-29 18:41:59', '20051303', 'Admin User', 'admin', 'Restored news item ID: 6', NULL),
(59, '2025-11-29 18:42:03', '20051303', 'Admin User', 'admin', 'Restored news item ID: 2', NULL),
(60, '2025-11-29 18:42:06', '20051303', 'Admin User', 'admin', 'Restored news item ID: 3', NULL),
(61, '2025-11-29 18:42:10', '20051303', 'Admin User', 'admin', 'Archived news item ID: 6', NULL),
(62, '2025-11-29 18:42:27', '20051303', 'Admin User', 'admin', 'Restored news item ID: 6', NULL),
(63, '2025-11-29 18:42:30', '20051303', 'Admin User', 'admin', 'Archived news item ID: 6', NULL),
(64, '2025-11-29 18:42:48', '202310009', 'Fernandez Danielle D.', 'student', 'User logged in successfully', NULL),
(65, '2025-11-29 18:43:27', '20051303', 'Admin User', 'admin', 'User logged in successfully', NULL),
(66, '2025-11-29 18:43:54', '20051303', 'Admin User', 'admin', 'Added campus news: eqeq', NULL),
(67, '2025-11-29 18:44:07', '202310009', 'Fernandez Danielle D.', 'student', 'User logged in successfully', NULL),
(68, '2025-11-29 18:48:27', '20051303', 'Admin User', 'admin', 'User logged in successfully', NULL),
(69, '2025-11-29 18:48:43', '20051303', 'Admin User', 'admin', 'Updated campus news: Test Title', NULL),
(70, '2025-11-29 18:51:08', '20051303', 'Admin User', 'admin', 'Updated campus news: Test Title', NULL),
(71, '2025-11-29 18:52:25', '20051303', 'Admin User', 'admin', 'Restored news item ID: 6', NULL),
(72, '2025-11-29 18:52:30', '20051303', 'Admin User', 'admin', 'Archived news item ID: 7', NULL),
(73, '2025-11-29 18:52:42', '20051303', 'Admin User', 'admin', 'Updated campus news: Test ahsda', NULL),
(74, '2025-11-29 18:53:02', '20051303', 'Admin User', 'admin', 'Updated campus news: jadjajajsad', NULL),
(75, '2025-11-29 18:53:12', '20051303', 'Admin User', 'admin', 'Updated campus news: jadjajajsad', NULL),
(76, '2025-11-29 18:54:06', '20051303', 'Admin User', 'admin', 'Updated campus news: jadjajajsad', NULL),
(77, '2025-11-29 18:55:37', '202310009', 'Fernandez Danielle D.', 'student', 'User logged in successfully', NULL),
(78, '2025-11-29 18:56:10', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(79, '2025-11-29 18:56:34', '202310009', 'Fernandez Danielle D.', 'student', 'User logged in successfully', NULL),
(80, '2025-11-29 18:57:37', '202310009', 'Fernandez Danielle D.', 'student', 'User logged in successfully', NULL),
(81, '2025-11-29 18:58:13', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(82, '2025-11-29 19:00:19', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(83, '2025-11-29 19:00:48', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(84, '2025-11-29 19:01:26', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(85, '2025-11-29 19:02:03', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(86, '2025-11-29 19:02:26', '20051303', 'Admin User', 'admin', 'User logged in successfully', NULL),
(87, '2025-11-29 19:02:32', '20051303', 'Admin User', 'admin', 'Archived news item ID: 6', NULL),
(88, '2025-11-29 19:03:39', '20051303', 'Admin User', 'admin', 'Added campus news: General Assembly', NULL),
(89, '2025-11-29 19:04:20', '20051303', 'Admin User', 'admin', 'Added campus news: General Assembly', NULL),
(90, '2025-11-29 19:04:27', '20051303', 'Admin User', 'admin', 'Archived news item ID: 2', NULL),
(91, '2025-11-29 19:04:29', '20051303', 'Admin User', 'admin', 'Archived news item ID: 3', NULL),
(92, '2025-11-29 19:04:43', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(93, '2025-11-29 19:06:17', '20051303', 'Admin User', 'admin', 'User logged in successfully', NULL),
(94, '2025-11-29 19:06:21', '20051303', 'Admin User', 'admin', 'Restored news item ID: 7', NULL),
(95, '2025-11-29 19:06:24', '20051303', 'Admin User', 'admin', 'Restored news item ID: 6', NULL),
(96, '2025-11-29 19:06:26', '20051303', 'Admin User', 'admin', 'Restored news item ID: 2', NULL),
(97, '2025-11-29 19:06:28', '20051303', 'Admin User', 'admin', 'Restored news item ID: 3', NULL),
(98, '2025-11-29 19:06:33', '20051303', 'Admin User', 'admin', 'Archived news item ID: 7', NULL),
(99, '2025-11-29 19:06:35', '20051303', 'Admin User', 'admin', 'Archived news item ID: 6', NULL),
(100, '2025-11-29 19:06:37', '20051303', 'Admin User', 'admin', 'Archived news item ID: 2', NULL),
(101, '2025-11-29 19:06:38', '20051303', 'Admin User', 'admin', 'Archived news item ID: 3', NULL),
(102, '2025-11-29 19:06:40', '20051303', 'Admin User', 'admin', 'Archived news item ID: 8', NULL),
(103, '2025-11-29 19:06:41', '20051303', 'Admin User', 'admin', 'Archived news item ID: 4', NULL),
(104, '2025-11-29 19:06:42', '20051303', 'Admin User', 'admin', 'Archived news item ID: 5', NULL),
(105, '2025-11-29 19:06:44', '20051303', 'Admin User', 'admin', 'Archived news item ID: 9', NULL),
(106, '2025-11-29 19:06:53', '20051303', 'Admin User', 'admin', 'Restored news item ID: 9', NULL),
(107, '2025-11-29 19:07:09', '20051303', 'Admin User', 'admin', 'Updated campus news: General Assembly', NULL),
(108, '2025-11-29 19:07:16', '20051303', 'Admin User', 'admin', 'Restored news item ID: 4', NULL),
(109, '2025-11-29 19:07:19', '20051303', 'Admin User', 'admin', 'Restored news item ID: 8', NULL),
(110, '2025-11-29 19:07:23', '20051303', 'Admin User', 'admin', 'Restored news item ID: 2', NULL),
(111, '2025-11-29 19:07:54', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(112, '2025-11-29 19:08:46', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(113, '2025-11-29 19:09:57', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(114, '2025-11-29 19:10:34', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(115, '2025-11-29 19:10:55', '20051303', 'Admin User', 'admin', 'User logged in successfully', NULL),
(116, '2025-11-29 19:11:01', '20051303', 'Admin User', 'admin', 'Archived news item ID: 9', NULL),
(117, '2025-11-29 19:11:03', '20051303', 'Admin User', 'admin', 'Archived news item ID: 8', NULL),
(118, '2025-11-29 19:11:43', '20051303', 'Admin User', 'admin', 'Added campus news: General Assembly IT', NULL),
(119, '2025-11-29 19:11:51', '20051303', 'Admin User', 'admin', 'Updated campus news: New Campus Facilities Unveiled', NULL),
(120, '2025-11-29 19:12:10', '20051303', 'Admin User', 'admin', 'Updated campus news: General Assembly IT', NULL),
(121, '2025-11-29 19:12:21', '20051303', 'Admin User', 'admin', 'Updated campus news: General Assembly IT', NULL),
(122, '2025-11-29 19:12:35', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(123, '2025-11-29 20:27:46', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(124, '2025-11-29 20:32:19', '20051303', 'Admin User', 'admin', 'User logged in successfully', NULL),
(125, '2025-11-29 20:55:54', '20051303', 'Admin User', 'admin', 'Archived user: 202310009', NULL),
(126, '2025-11-29 21:01:57', '20051303', 'Admin User', 'admin', 'User logged in successfully', NULL),
(127, '2025-11-29 21:02:22', '20051303', 'Admin User', 'admin', 'Restored user: 202310009_archived_1', NULL),
(128, '2025-11-29 21:02:33', '20051303', 'Admin User', 'admin', 'Archived user: 202310009', NULL),
(129, '2025-11-29 21:02:44', '20051303', 'Admin User', 'admin', 'Restored user: 202310009_archived_1', NULL),
(130, '2025-11-29 21:03:23', '20051303', 'Admin User', 'admin', 'Archived user: 202310009', NULL),
(131, '2025-11-29 21:03:27', '20051303', 'Admin User', 'admin', 'Restored user: 202310009_archived_1', NULL),
(132, '2025-11-29 21:03:32', '20051303', 'Admin User', 'admin', 'Archived user: 202311443', NULL),
(133, '2025-11-29 21:03:35', '20051303', 'Admin User', 'admin', 'Restored user: 202311443_archived_1', NULL),
(134, '2025-11-29 21:04:07', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(135, '2025-11-29 21:04:31', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(136, '2025-11-29 21:17:32', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(137, '2025-11-29 21:19:16', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(138, '2025-11-29 21:22:25', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(139, '2025-11-29 21:22:54', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(140, '2025-11-29 21:24:05', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(141, '2025-11-29 21:24:26', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(142, '2025-11-29 21:34:36', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(143, '2025-11-29 21:36:31', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(144, '2025-11-29 21:37:29', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(145, '2025-11-29 21:38:43', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(146, '2025-11-29 22:14:53', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(147, '2025-11-29 22:23:26', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(148, '2025-11-29 22:39:52', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(149, '2025-11-29 22:43:30', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(150, '2025-11-29 22:48:18', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(151, '2025-11-29 22:49:54', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(152, '2025-11-29 22:51:07', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(153, '2025-11-29 22:51:58', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(154, '2025-11-29 22:52:30', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(155, '2025-11-29 22:55:03', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(156, '2025-11-29 22:56:38', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(157, '2025-11-29 22:57:55', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(158, '2025-11-29 22:58:30', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(159, '2025-11-29 23:00:45', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(160, '2025-11-29 23:01:59', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(161, '2025-11-29 23:02:35', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(162, '2025-11-29 23:06:40', '20051303', 'Admin User', 'admin', 'User logged in successfully', NULL),
(163, '2025-11-29 23:16:23', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(164, '2025-11-29 23:16:59', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(165, '2025-11-29 23:17:35', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(166, '2025-11-29 23:18:16', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(167, '2025-11-29 23:18:55', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(168, '2025-11-30 00:00:52', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(169, '2025-11-30 00:01:19', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(170, '2025-11-30 00:32:43', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(171, '2025-11-30 00:33:00', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(172, '2025-11-30 00:33:34', '20051303', 'Admin User', 'admin', 'User logged in successfully', NULL),
(173, '2025-11-30 00:33:40', '20051303', 'Admin User', 'admin', 'Restored news item ID: 3', NULL),
(174, '2025-11-30 00:33:54', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(175, '2025-11-30 00:35:08', '20051303', 'Admin User', 'admin', 'User logged in successfully', NULL),
(176, '2025-11-30 00:35:42', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(177, '2025-11-30 01:41:28', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(178, '2025-11-30 01:41:37', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(179, '2025-11-30 01:42:03', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(180, '2025-11-30 01:42:19', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(181, '2025-11-30 01:46:23', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(182, '2025-11-30 01:55:10', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(183, '2025-11-30 02:01:10', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(184, '2025-11-30 02:04:07', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(185, '2025-11-30 02:04:15', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(186, '2025-11-30 02:12:21', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(187, '2025-11-30 02:13:07', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(188, '2025-11-30 02:18:36', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(189, '2025-11-30 02:19:59', '20051303', 'Admin User', 'admin', 'User logged in successfully', NULL),
(190, '2025-11-30 02:27:21', '20051303', 'Admin User', 'admin', 'Added campus news: Birthday Of Marlou', NULL),
(191, '2025-11-30 02:27:27', '20051303', 'Admin User', 'admin', 'Added campus news: Birthday Of Marlou', NULL),
(192, '2025-11-30 02:27:42', '20051303', 'Admin User', 'admin', 'Added campus news: Birthday Of Marlou', NULL),
(193, '2025-11-30 02:27:49', '20051303', 'Admin User', 'admin', 'Added campus news: Birthday Of Marlou', NULL),
(194, '2025-11-30 02:27:59', '20051303', 'Admin User', 'admin', 'Archived news item ID: 2', NULL),
(195, '2025-11-30 02:28:19', '20051303', 'Admin User', 'admin', 'Restored news item ID: 9', NULL),
(196, '2025-11-30 02:28:24', '20051303', 'Admin User', 'admin', 'Archived news item ID: 14', NULL),
(197, '2025-11-30 02:28:26', '20051303', 'Admin User', 'admin', 'Archived news item ID: 13', NULL),
(198, '2025-11-30 02:29:11', '20051303', 'Admin User', 'admin', 'Restored news item ID: 2', NULL),
(199, '2025-11-30 02:29:14', '20051303', 'Admin User', 'admin', 'Restored news item ID: 5', NULL),
(200, '2025-11-30 02:29:24', '20051303', 'Admin User', 'admin', 'Added campus news: adasdawqeq', NULL),
(201, '2025-11-30 02:29:40', '20051303', 'Admin User', 'admin', 'Archived news item ID: 15', NULL),
(202, '2025-11-30 02:29:54', '20051303', 'Admin User', 'admin', 'Added campus news: qweqweqeq', NULL),
(203, '2025-11-30 02:30:24', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(204, '2025-11-30 02:37:34', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(205, '2025-11-30 02:37:44', '20051303', 'Admin User', 'admin', 'User logged in successfully', NULL),
(206, '2025-11-30 02:37:48', '20051303', 'Admin User', 'admin', 'Archived news item ID: 16', NULL),
(207, '2025-11-30 02:38:03', '20051303', 'Admin User', 'admin', 'Added campus news: hahahahaha', NULL),
(208, '2025-11-30 02:38:30', '20051303', 'Admin User', 'admin', 'Archived news item ID: 17', NULL),
(209, '2025-11-30 02:38:40', '20051303', 'Admin User', 'admin', 'Added campus news: dadadada', NULL),
(210, '2025-11-30 02:38:45', '20051303', 'Admin User', 'admin', 'Added campus news: dadadada', NULL),
(211, '2025-11-30 02:41:31', '20051303', 'Admin User', 'admin', 'Archived news item ID: 19', NULL),
(212, '2025-11-30 02:41:33', '20051303', 'Admin User', 'admin', 'Archived news item ID: 18', NULL),
(213, '2025-11-30 02:41:48', '20051303', 'Admin User', 'admin', 'Added campus news: vavavavava', NULL),
(214, '2025-11-30 02:41:48', '20051303', 'Admin User', 'admin', 'Sent campus news notifications: 9 successful, 0 failed for: vavavavava', NULL),
(215, '2025-11-30 02:42:05', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(216, '2025-11-30 02:42:24', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(217, '2025-11-30 02:42:48', '20051303', 'Admin User', 'admin', 'User logged in successfully', NULL),
(218, '2025-11-30 02:43:06', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(219, '2025-11-30 02:43:25', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(220, '2025-11-30 02:49:07', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(221, '2025-11-30 02:55:53', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(222, '2025-11-30 03:07:08', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(223, '2025-11-30 03:07:43', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(224, '2025-11-30 03:08:07', '20051303', 'Admin User', 'admin', 'User logged in successfully', NULL),
(225, '2025-11-30 03:08:12', '20051303', 'Admin User', 'admin', 'Archived news item ID: 20', NULL),
(226, '2025-11-30 03:08:27', '20051303', 'Admin User', 'admin', 'Archived news item ID: 2', NULL),
(227, '2025-11-30 03:08:29', '20051303', 'Admin User', 'admin', 'Archived news item ID: 3', NULL),
(228, '2025-11-30 03:08:30', '20051303', 'Admin User', 'admin', 'Archived news item ID: 4', NULL),
(229, '2025-11-30 03:08:32', '20051303', 'Admin User', 'admin', 'Archived news item ID: 5', NULL),
(230, '2025-11-30 03:08:38', '20051303', 'Admin User', 'admin', 'Restored news item ID: 2', NULL),
(231, '2025-11-30 03:08:41', '20051303', 'Admin User', 'admin', 'Restored news item ID: 3', NULL),
(232, '2025-11-30 03:08:44', '20051303', 'Admin User', 'admin', 'Restored news item ID: 4', NULL),
(233, '2025-11-30 03:08:48', '20051303', 'Admin User', 'admin', 'Restored news item ID: 5', NULL),
(234, '2025-11-30 03:08:58', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(235, '2025-11-30 03:09:12', '20051303', 'Admin User', 'admin', 'User logged in successfully', NULL),
(236, '2025-11-30 03:09:21', '20051303', 'Admin User', 'admin', 'Added campus news: qweqwewqeq', NULL),
(237, '2025-11-30 03:09:21', '20051303', 'Admin User', 'admin', 'Sent campus news notifications: 9 successful, 0 failed for: qweqwewqeq', NULL),
(238, '2025-11-30 03:09:31', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(239, '2025-11-30 03:09:47', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(240, '2025-11-30 03:10:04', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(241, '2025-11-30 03:10:19', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(242, '2025-11-30 03:14:32', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(243, '2025-11-30 03:23:30', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(244, '2025-11-30 03:23:49', '20051303', 'Admin User', 'admin', 'User logged in successfully', NULL),
(245, '2025-11-30 03:23:56', '20051303', 'Admin User', 'admin', 'Archived news item ID: 21', NULL),
(246, '2025-11-30 03:24:12', '20051303', 'Admin User', 'admin', 'Added campus news: fFfFf', NULL),
(247, '2025-11-30 03:24:12', '20051303', 'Admin User', 'admin', 'Sent campus news notifications: 9 successful, 0 failed for: fFfFf', NULL),
(248, '2025-11-30 03:24:28', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(249, '2025-11-30 03:24:42', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(250, '2025-11-30 03:24:58', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(251, '2025-11-30 03:25:14', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(252, '2025-11-30 03:29:51', '20051303', 'Admin User', 'admin', 'User logged in successfully', NULL),
(253, '2025-11-30 03:29:53', '20051303', 'Admin User', 'admin', 'Archived news item ID: 22', NULL),
(254, '2025-11-30 03:30:01', '20051303', 'Admin User', 'admin', 'Added campus news: 1231231', NULL),
(255, '2025-11-30 03:30:01', '20051303', 'Admin User', 'admin', 'Sent campus news notifications: 9 successful, 0 failed for: 1231231', NULL),
(256, '2025-11-30 03:30:21', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(257, '2025-11-30 03:33:05', '20051303', 'Admin User', 'admin', 'User logged in successfully', NULL),
(258, '2025-11-30 03:33:16', '20051303', 'Admin User', 'admin', 'Added campus news: adaseqe', NULL),
(259, '2025-11-30 03:33:16', '20051303', 'Admin User', 'admin', 'Sent campus news notifications: 9 successful, 0 failed for: adaseqe', NULL),
(260, '2025-11-30 03:33:29', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(261, '2025-11-30 03:35:30', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(262, '2025-11-30 03:37:27', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(263, '2025-11-30 03:37:59', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(264, '2025-11-30 03:38:50', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(265, '2025-11-30 03:48:28', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(266, '2025-11-30 03:49:20', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(267, '2025-11-30 03:49:34', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(268, '2025-11-30 03:51:42', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(269, '2025-11-30 03:55:22', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(270, '2025-11-30 03:56:08', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(271, '2025-11-30 03:58:18', '20051303', 'Admin User', 'admin', 'User logged in successfully', NULL),
(272, '2025-11-30 03:58:44', '202310009', 'Fernandez Danielle D.', 'student', 'User logged in successfully', NULL),
(273, '2025-11-30 03:59:12', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(274, '2025-11-30 04:00:05', '202310009', 'Fernandez Danielle D.', 'student', 'User logged in successfully', NULL),
(275, '2025-11-30 04:01:21', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(276, '2025-11-30 04:04:28', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(277, '2025-11-30 04:17:12', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(278, '2025-11-30 04:17:40', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(279, '2025-11-30 12:07:33', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(280, '2025-11-30 12:17:10', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(281, '2025-11-30 12:27:56', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(282, '2025-11-30 12:47:59', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(283, '2025-11-30 13:05:05', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(284, '2025-11-30 13:05:21', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(285, '2025-11-30 13:11:08', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(286, '2025-11-30 13:12:11', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(287, '2025-11-30 13:12:17', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(288, '2025-11-30 13:12:55', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(289, '2025-11-30 13:20:11', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(290, '2025-11-30 13:39:23', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(291, '2025-11-30 13:45:22', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(292, '2025-11-30 13:45:43', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(293, '2025-11-30 13:52:30', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(294, '2025-11-30 13:52:37', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(295, '2025-11-30 13:54:22', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(296, '2025-11-30 14:05:52', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(297, '2025-11-30 14:06:28', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(298, '2025-11-30 14:06:51', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(299, '2025-11-30 14:07:45', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(300, '2025-11-30 14:08:58', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(301, '2025-11-30 14:09:58', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(302, '2025-11-30 14:25:49', '20051303', 'Admin User', 'admin', 'User logged in successfully', NULL),
(303, '2025-11-30 14:34:18', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(304, '2025-11-30 14:34:51', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(305, '2025-11-30 14:34:56', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(306, '2025-11-30 14:41:56', '202311444', 'JUSTIN PAOLO BALOYO', 'student', 'User logged in successfully', NULL),
(307, '2025-11-30 14:43:46', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(308, '2025-11-30 14:44:35', '202311444', 'JUSTIN PAOLO BALOYO', 'student', 'User logged in successfully', NULL),
(309, '2025-11-30 15:01:37', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(310, '2025-11-30 15:02:08', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(311, '2025-11-30 15:02:29', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(312, '2025-11-30 15:04:15', '202311444', 'JUSTIN PAOLO BALOYO', 'student', 'User logged in successfully', NULL),
(313, '2025-11-30 15:05:29', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(314, '2025-11-30 15:09:25', '202311444', 'JUSTIN PAOLO BALOYO', 'student', 'User logged in successfully', NULL),
(315, '2025-11-30 15:17:44', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(316, '2025-11-30 15:19:07', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(317, '2025-11-30 15:20:17', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(318, '2025-11-30 15:22:52', '202311444', 'JUSTIN PAOLO BALOYO', 'student', 'User logged in successfully', NULL),
(319, '2025-11-30 15:38:46', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(320, '2025-11-30 15:41:30', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(321, '2025-11-30 15:42:14', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(322, '2025-11-30 15:42:50', '202311444', 'JUSTIN PAOLO BALOYO', 'student', 'User logged in successfully', NULL),
(323, '2025-11-30 15:53:21', '202311442', 'LANZ ANTONIE AGUI', 'student', 'User logged in successfully', NULL),
(324, '2025-11-30 15:56:18', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(325, '2025-11-30 15:57:21', '202311444', 'JUSTIN PAOLO BALOYO', 'student', 'User logged in successfully', NULL),
(326, '2025-11-30 17:12:48', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(327, '2025-11-30 17:19:54', '202311444', 'JUSTIN PAOLO BALOYO', 'student', 'User logged in successfully', NULL),
(328, '2025-11-30 17:22:46', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(329, '2025-11-30 17:26:12', '202311444', 'JUSTIN PAOLO BALOYO', 'student', 'User logged in successfully', NULL),
(330, '2025-11-30 17:27:18', '202311444', 'JUSTIN PAOLO BALOYO', 'student', 'User logged in successfully', NULL),
(331, '2025-11-30 17:30:21', '202311444', 'JUSTIN PAOLO BALOYO', 'student', 'User logged in successfully', NULL),
(332, '2025-11-30 17:31:10', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(333, '2025-11-30 17:33:15', '202311444', 'JUSTIN PAOLO BALOYO', 'student', 'User logged in successfully', NULL),
(334, '2025-11-30 17:48:36', '202311444', 'JUSTIN PAOLO BALOYO', 'student', 'User logged in successfully', NULL),
(335, '2025-11-30 17:51:13', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(336, '2025-11-30 17:52:40', '202311444', 'JUSTIN PAOLO BALOYO', 'student', 'User logged in successfully', NULL),
(337, '2025-11-30 17:56:11', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(338, '2025-11-30 17:56:51', '202311444', 'JUSTIN PAOLO BALOYO', 'student', 'User logged in successfully', NULL),
(339, '2025-11-30 18:02:47', '202311444', 'JUSTIN PAOLO BALOYO', 'student', 'User logged in successfully', NULL),
(340, '2025-11-30 18:13:57', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(341, '2025-11-30 18:14:43', '202311444', 'JUSTIN PAOLO BALOYO', 'student', 'User logged in successfully', NULL),
(342, '2025-11-30 18:14:56', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(343, '2025-11-30 18:15:20', '202311444', 'JUSTIN PAOLO BALOYO', 'student', 'User logged in successfully', NULL),
(344, '2025-11-30 18:15:46', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(345, '2025-11-30 18:35:33', '202311444', 'JUSTIN PAOLO BALOYO', 'student', 'User logged in successfully', NULL),
(346, '2025-11-30 21:35:11', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(347, '2025-11-30 21:35:32', '202311444', 'JUSTIN PAOLO BALOYO', 'student', 'User logged in successfully', NULL),
(348, '2025-11-30 21:46:48', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(349, '2025-11-30 21:55:27', '202311444', 'JUSTIN PAOLO BALOYO', 'student', 'User logged in successfully', NULL),
(350, '2025-11-30 22:00:40', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(351, '2025-11-30 22:00:54', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(352, '2025-11-30 22:01:08', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(353, '2025-11-30 22:02:18', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(354, '2025-11-30 22:06:45', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(355, '2025-11-30 22:39:16', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(356, '2025-11-30 22:39:28', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(357, '2025-11-30 22:43:05', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(358, '2025-11-30 23:04:24', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(359, '2025-11-30 23:04:55', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(360, '2025-11-30 23:18:01', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(361, '2025-11-30 23:18:19', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(362, '2025-11-30 23:18:38', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(363, '2025-11-30 23:28:52', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(364, '2025-11-30 23:30:15', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(365, '2025-11-30 23:40:30', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(366, '2025-11-30 23:40:36', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(367, '2025-11-30 23:41:34', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(368, '2025-11-30 23:42:01', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(369, '2025-11-30 23:42:12', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(370, '2025-11-30 23:43:05', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(371, '2025-11-30 23:43:39', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(372, '2025-11-30 23:44:01', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(373, '2025-11-30 23:46:26', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(374, '2025-11-30 23:47:16', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(375, '2025-11-30 23:47:43', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(376, '2025-11-30 23:55:07', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(377, '2025-11-30 23:58:29', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(378, '2025-12-01 00:04:55', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(379, '2025-12-01 00:05:11', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(380, '2025-12-01 00:05:23', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(381, '2025-12-01 00:05:46', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(382, '2025-12-01 00:06:20', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(383, '2025-12-01 00:06:46', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(384, '2025-12-01 00:07:11', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(385, '2025-12-01 00:07:35', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(386, '2025-12-01 00:09:01', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(387, '2025-12-01 00:09:17', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(388, '2025-12-01 00:09:36', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(389, '2025-12-01 00:10:21', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(390, '2025-12-01 00:19:43', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(391, '2025-12-01 00:20:04', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(392, '2025-12-01 00:20:25', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(393, '2025-12-01 00:20:44', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(394, '2025-12-01 00:21:10', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(395, '2025-12-01 00:21:32', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(396, '2025-12-01 00:21:54', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(397, '2025-12-01 00:22:17', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(398, '2025-12-01 00:22:57', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(399, '2025-12-01 00:28:50', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(400, '2025-12-01 00:29:30', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(401, '2025-12-01 00:29:46', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(402, '2025-12-01 00:30:46', '20062010', 'Unknown User', 'unknown', 'Failed login attempt - failed - invalid password', NULL),
(403, '2025-12-01 00:30:49', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(404, '2025-12-01 00:31:24', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(405, '2025-12-01 00:31:55', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(406, '2025-12-01 00:46:40', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(407, '2025-12-01 00:46:49', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(408, '2025-12-01 00:48:45', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(409, '2025-12-01 00:49:07', '20062010', 'Unknown User', 'unknown', 'Failed login attempt - failed - invalid password', NULL),
(410, '2025-12-01 00:49:10', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(411, '2025-12-01 00:52:57', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(412, '2025-12-01 00:56:22', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(413, '2025-12-01 00:56:28', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(414, '2025-12-01 00:57:10', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(415, '2025-12-01 00:57:45', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(416, '2025-12-01 00:58:09', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(417, '2025-12-01 00:58:35', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(418, '2025-12-01 00:58:54', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(419, '2025-12-01 00:59:15', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(420, '2025-12-01 00:59:39', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(421, '2025-12-01 00:59:53', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(422, '2025-12-01 01:00:12', '20062010', 'Prof. Maricel Barrameda', 'faculty', 'User logged in successfully', NULL),
(423, '2025-12-01 01:03:40', '20201123', 'Dr. Leonard Alejandro', 'programChair', 'User logged in successfully', NULL),
(424, '2025-12-01 01:05:13', '200922331', 'Archie Santiago', 'dean', 'User logged in successfully', NULL),
(425, '2025-12-01 01:06:35', '202311444', 'JUSTIN PAOLO BALOYO', 'student', 'User logged in successfully', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `campus_news`
--

CREATE TABLE `campus_news` (
  `id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `summary` text NOT NULL,
  `image` varchar(500) DEFAULT NULL,
  `content` text DEFAULT NULL,
  `date_published` date NOT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `created_by` varchar(20) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `campus_news`
--

INSERT INTO `campus_news` (`id`, `title`, `summary`, `image`, `content`, `date_published`, `is_active`, `created_by`, `created_at`) VALUES
(2, 'University Week 2025: A Smashing Success!', 'Relive the best moments from our University Week celebrations with photos and highlights from all the events.', 'https://placehold.co/600x400/0284C7/FFFFFF?text=Univ+Week', NULL, '2025-11-28', 1, '20051303', '2025-11-28 17:33:00'),
(3, 'College of Engineering Tops IT Summit', 'Our very own students dominated the regional IT Summit, bringing home multiple awards and recognition.', 'https://placehold.co/600x400/059669/FFFFFF?text=IT+Summit', NULL, '2025-11-25', 1, '20051303', '2025-11-28 17:33:00'),
(4, 'New Campus Facilities Unveiled', 'The new library and sports complex are now open for students and faculty with state-of-the-art facilities.', 'https://placehold.co/600x400/D97706/FFFFFF?text=New+Facilities', '', '2025-11-20', 1, '20051303', '2025-11-28 17:33:00'),
(5, 'Research Grant for AI Ethics Secured', 'The university has secured a new research grant focusing on ethical AI development and implementation.', 'https://placehold.co/600x400/7C3AED/FFFFFF?text=AI+Grant', NULL, '2025-11-15', 1, '20051303', '2025-11-28 17:33:00'),
(15, 'adasdawqeq', 'qweqweqada', '', 'qeqeqweasd', '2025-12-02', 0, '20051303', '2025-11-29 18:29:24'),
(16, 'qweqweqeq', 'qwewqeqwe', '', 'qweqeqeq', '2025-12-04', 0, '20051303', '2025-11-29 18:29:54'),
(17, 'hahahahaha', 'ahahahahaha', '', 'hahahahahaha', '2025-12-04', 0, '20051303', '2025-11-29 18:38:03'),
(18, 'dadadada', 'adadadad', '', 'adadadada', '2025-12-06', 0, '20051303', '2025-11-29 18:38:40'),
(19, 'dadadada', 'adadadad', '', 'adadadada', '2025-12-06', 0, '20051303', '2025-11-29 18:38:45'),
(20, 'vavavavava', 'vavavava', '', 'vavavavava', '2025-12-04', 0, '20051303', '2025-11-29 18:41:48'),
(21, 'qweqwewqeq', 'qweqweqeq', '', 'qweqeqweqw', '2025-12-03', 0, '20051303', '2025-11-29 19:09:21'),
(22, 'fFfFf', 'afafafafa', '', 'fafafafa', '2025-12-05', 0, '20051303', '2025-11-29 19:24:12'),
(23, '1231231', '1231313', '', '123131', '2025-12-03', 1, '20051303', '2025-11-29 19:30:01'),
(24, 'adaseqe', 'asdgfdgdgd', '', 'hjgjhgjgjy', '2025-12-06', 1, '20051303', '2025-11-29 19:33:16');

-- --------------------------------------------------------

--
-- Table structure for table `courses`
--

CREATE TABLE `courses` (
  `id` varchar(20) NOT NULL,
  `title` varchar(200) NOT NULL,
  `units` int(11) NOT NULL,
  `description` text DEFAULT NULL,
  `schedule` varchar(100) DEFAULT NULL,
  `room` varchar(50) DEFAULT NULL,
  `faculty` varchar(100) DEFAULT NULL,
  `current_slots` int(11) DEFAULT 0,
  `max_slots` int(11) DEFAULT 50,
  `image` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `courses`
--

INSERT INTO `courses` (`id`, `title`, `units`, `description`, `schedule`, `room`, `faculty`, `current_slots`, `max_slots`, `image`) VALUES
('CS123', 'Mobile Programming 1 Lec', 3, 'Fundamentals', 'TTH 7:00-8:00', 'Bldg B 105', '20062010', 0, 40, 'https://placehold.co/600x400/10B981/FFFFFF?text=CS123'),
('CS211', 'Mobile Programming 2 Lab', 3, 'Advance Mobile development', 'MWF 2:00-5:00', 'Bldg B 105', '20062010', 0, 40, 'https://placehold.co/600x400/FB923C/FFFFFF?text=CS211'),
('CS300', 'Capstone 2', 3, 'Project', 'MWF 1:00-2:00', 'Bldg B 105', '20062010', 0, 40, 'https://placehold.co/600x400/F87171/FFFFFF?text=CS300'),
('CS320', 'Capstone 1', 3, 'Project', 'TTH 4:00-5:30', 'Bldg B 106', '20062010', 0, 30, 'https://placehold.co/600x400/2DD4BF/FFFFFF?text=CS320'),
('CS333', 'Mobile Programming 1 Lab', 3, 'Android and iOS development.', 'W 1:00-3:50', 'Bldg B 106', '20062010', 0, 40, 'https://placehold.co/600x400/E879F9/FFFFFF?text=CS333'),
('CS404', 'Mobile Programming 2 Lec', 3, 'Advanced  design and analysis.', 'MWF 10:00-11:00', 'Bldg B 401', '20062010', 0, 30, 'https://placehold.co/600x400/14B8A6/FFFFFF?text=CS404'),
('IT101', 'Intro to Computing 1 Lec', 3, 'Fundamentals of computing.', 'MWF 9:00-10:00', 'Bldg A 301', '20062010', 0, 50, 'https://placehold.co/600x400/3B82F6/FFFFFF?text=IT101'),
('IT107', 'Intro to Computing 2 Lab', 2, '', 'MWF 2:00-6:00', 'Bldg B 105', '20062010', 0, 40, NULL),
('IT210', 'Intro to Computing 2 Lec', 3, 'Frontend and backend web technologies.', 'TTH 10:00-11:30', 'Bldg A 301', '20062010', 0, 40, 'https://placehold.co/600x400/F472B6/FFFFFF?text=IT210'),
('IT301', 'Networking 2 Lab', 2, '', 'MWF 2:00-5:00', 'Bldg B 105', '20062010', 0, 40, 'https://placehold.co/600x400/FCD34D/FFFFFF?text=IT301'),
('IT305', 'Networking 1 Lec', 2, '', 'MWF 2:00-3:00', 'Bldg B 105', '20062010', 0, 40, NULL),
('IT312', 'Networking 2 Lec', 2, 'Networking Fundamentals', 'MWF 11:00-12:00', 'Bldg A 302', '20062010', 0, 40, 'https://placehold.co/600x400/F472B6/FFFFFF?text=IT312'),
('IT402', 'Intro to Computing 1 Lab', 2, '', 'TTH 1:00-2:30', 'Bldg B 105', '20062010', 0, 40, NULL),
('IT419', 'Networking 1 Lab', 2, '', 'TTH 4:00-5:30', 'Bldg B 106', '20062010', 0, 40, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `course_requirements`
--

CREATE TABLE `course_requirements` (
  `id` int(11) NOT NULL,
  `course_id` varchar(20) NOT NULL,
  `required_course_id` varchar(20) NOT NULL,
  `requirement_type` enum('prerequisite','corequisite') NOT NULL,
  `min_grade` decimal(3,2) DEFAULT 3.00
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `course_requirements`
--

INSERT INTO `course_requirements` (`id`, `course_id`, `required_course_id`, `requirement_type`, `min_grade`) VALUES
(9, 'IT210', 'IT101', 'prerequisite', 3.00),
(10, 'IT107', 'IT101', 'prerequisite', 3.00),
(11, 'IT101', 'IT402', 'corequisite', 3.00),
(12, 'IT402', 'IT101', 'corequisite', 3.00),
(13, 'IT210', 'IT107', 'corequisite', 3.00),
(14, 'IT107', 'IT210', 'corequisite', 3.00),
(15, 'IT312', 'IT305', 'prerequisite', 3.00),
(16, 'IT301', 'IT305', 'prerequisite', 3.00),
(17, 'IT305', 'IT419', 'corequisite', 3.00),
(18, 'IT419', 'IT305', 'corequisite', 3.00),
(19, 'IT312', 'IT301', 'corequisite', 3.00),
(20, 'IT301', 'IT312', 'corequisite', 3.00),
(21, 'CS404', 'CS123', 'prerequisite', 3.00),
(22, 'CS211', 'CS123', 'prerequisite', 3.00),
(23, 'CS123', 'CS333', 'corequisite', 3.00),
(24, 'CS333', 'CS123', 'corequisite', 3.00),
(25, 'CS404', 'CS211', 'corequisite', 3.00),
(26, 'CS211', 'CS404', 'corequisite', 3.00),
(27, 'CS300', 'CS320', 'prerequisite', 3.00),
(28, 'CS404', 'CS333', 'prerequisite', 3.00),
(29, 'CS211', 'CS333', 'prerequisite', 3.00);

-- --------------------------------------------------------

--
-- Table structure for table `enrollments`
--

CREATE TABLE `enrollments` (
  `id` int(11) NOT NULL,
  `student_id` varchar(20) NOT NULL,
  `course_id` varchar(20) NOT NULL,
  `academic_year` varchar(20) NOT NULL,
  `semester` varchar(10) NOT NULL,
  `status` enum('enrolled','dropped','Regular','Irregular') DEFAULT 'enrolled',
  `enrolled_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `enrollments`
--

INSERT INTO `enrollments` (`id`, `student_id`, `course_id`, `academic_year`, `semester`, `status`, `enrolled_at`) VALUES
(0, '202311444', 'CS123', '2023-2024', '1', 'Regular', '2025-11-30 10:13:41'),
(0, '202311444', 'CS123', '2023-2024', '2', 'Irregular', '2025-11-30 13:56:01'),
(0, '202311444', 'CS333', '2023-2024', '1', 'Regular', '2025-11-30 10:13:41'),
(0, '202311444', 'CS333', '2023-2024', '2', 'Irregular', '2025-11-30 13:56:01'),
(0, '202311444', 'IT101', '2023-2024', '2', 'Regular', '2025-11-30 10:15:34'),
(0, '202311444', 'IT402', '2023-2024', '2', 'Regular', '2025-11-30 10:15:34');

-- --------------------------------------------------------

--
-- Table structure for table `faculty_schedule`
--

CREATE TABLE `faculty_schedule` (
  `id` int(11) NOT NULL,
  `faculty_id` varchar(20) NOT NULL,
  `course_id` varchar(20) NOT NULL,
  `day` varchar(20) NOT NULL,
  `time` varchar(50) NOT NULL,
  `room` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `grades`
--

CREATE TABLE `grades` (
  `id` int(11) NOT NULL,
  `student_id` varchar(20) NOT NULL,
  `course_id` varchar(20) NOT NULL,
  `academic_year` varchar(20) NOT NULL,
  `semester` varchar(10) NOT NULL,
  `prelim` decimal(3,2) DEFAULT NULL,
  `midterm` decimal(3,2) DEFAULT NULL,
  `finals` decimal(3,2) DEFAULT NULL,
  `last_updated` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `updated_by` varchar(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `grades`
--

INSERT INTO `grades` (`id`, `student_id`, `course_id`, `academic_year`, `semester`, `prelim`, `midterm`, `finals`, `last_updated`, `updated_by`) VALUES
(276, '202311444', 'CS333', '2023-2024', '1', 5.00, 5.00, 5.00, '2025-11-30 13:54:55', '20062010'),
(277, '202311444', 'CS123', '2023-2024', '1', 1.00, 1.00, 1.00, '2025-11-30 13:55:07', '20062010'),
(278, '202311444', 'CS123', '2023-2024', '2', 1.00, 1.00, 1.00, '2025-11-30 17:08:00', '20062010'),
(279, '202311444', 'CS333', '2023-2024', '2', 1.00, 1.00, 1.00, '2025-11-30 17:08:06', '20062010');

-- --------------------------------------------------------

--
-- Table structure for table `grades_backup`
--

CREATE TABLE `grades_backup` (
  `id` int(11) NOT NULL,
  `student_id` varchar(20) NOT NULL,
  `course_id` varchar(20) NOT NULL,
  `academic_year` varchar(20) NOT NULL,
  `semester` varchar(10) NOT NULL,
  `prelim` decimal(3,2) DEFAULT NULL,
  `midterm` decimal(3,2) DEFAULT NULL,
  `finals` decimal(3,2) DEFAULT NULL,
  `last_updated` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `updated_by` varchar(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `grades_backup`
--

INSERT INTO `grades_backup` (`id`, `student_id`, `course_id`, `academic_year`, `semester`, `prelim`, `midterm`, `finals`, `last_updated`, `updated_by`) VALUES
(86, '202311443', 'IT101', '2023-2024', '2', 1.00, 1.00, 2.00, '2025-11-28 18:08:30', '20062010'),
(212, '202311444', 'IT101', '2023-2024', '2', 1.50, 1.75, 1.75, '2025-11-28 18:08:30', '20062010'),
(0, '202311443', 'IT101', '2023-2024', '2', 1.00, 1.00, 2.00, '2025-11-28 18:08:30', '20062010'),
(0, '202311444', 'IT101', '2023-2024', '2', 1.50, 1.75, 1.75, '2025-11-28 18:08:30', '20062010');

-- --------------------------------------------------------

--
-- Table structure for table `messages`
--

CREATE TABLE `messages` (
  `id` int(11) NOT NULL,
  `from_id` varchar(20) NOT NULL,
  `to_id` varchar(20) NOT NULL,
  `subject` varchar(255) NOT NULL,
  `body` text NOT NULL,
  `folder` enum('inbox','sent','archive') DEFAULT 'inbox',
  `is_read` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `messages`
--

INSERT INTO `messages` (`id`, `from_id`, `to_id`, `subject`, `body`, `folder`, `is_read`, `created_at`) VALUES
(55, '202311442', '20062010', 'Grade Consultation', 'Hi po maam', 'inbox', 1, '2025-11-30 06:05:39'),
(56, '202311442', '20062010', 'Grade Consultation', 'Hi po maam', 'sent', 0, '2025-11-30 06:05:39'),
(57, '20062010', '202311442', 'RE: Grade Consultation', 'Bakit nak', 'inbox', 1, '2025-11-30 06:06:17'),
(58, '20062010', '202311442', 'RE: Grade Consultation', 'Bakit nak', 'sent', 0, '2025-11-30 06:06:17');

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

CREATE TABLE `notifications` (
  `id` int(11) NOT NULL,
  `user_id` varchar(20) NOT NULL,
  `text` text NOT NULL,
  `link` varchar(255) DEFAULT NULL,
  `type` varchar(50) DEFAULT 'general',
  `is_read` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `notifications`
--

INSERT INTO `notifications` (`id`, `user_id`, `text`, `link`, `type`, `is_read`, `created_at`) VALUES
(1, '202311442', 'Your grade for CS123 has been encoded.', NULL, 'general', 1, '2025-11-28 13:04:14'),
(2, '202311442', 'New announcement: Midterm Exams Schedule', NULL, 'general', 1, '2025-11-27 15:04:14'),
(3, '202311442', 'Welcome to eCampusConnect!', NULL, 'general', 1, '2025-11-25 15:04:14'),
(4, '20062011', 'Grade submission for CS123 completed successfully.', NULL, 'general', 0, '2025-11-28 17:54:39'),
(5, '20062011', 'New student enrolled in your CS211 course.', NULL, 'general', 0, '2025-11-28 15:54:39'),
(6, '20062011', 'Department meeting reminder: Friday 3:00 PM', NULL, 'general', 1, '2025-11-27 17:54:39'),
(7, '20062011', 'Your course schedule has been updated for next semester.', NULL, 'general', 0, '2025-11-28 13:54:39'),
(8, '20062010', 'Research grant proposal needs your review.', NULL, 'general', 1, '2025-11-28 17:54:39'),
(9, '20062010', 'New teaching assistant assigned to your courses.', NULL, 'general', 1, '2025-11-28 14:54:39'),
(10, '20062010', 'Your submission has been Approved by the Dean', NULL, 'general', 1, '2025-11-29 05:01:58'),
(11, '20062011', 'Your submission has been Approved by the Dean', NULL, 'general', 0, '2025-11-29 05:02:08'),
(12, '20062010', '📢 New Campus News: vavavavava', 'campus_news.php?id=20', 'campus_news', 1, '2025-11-29 18:41:48'),
(13, '20062011', '📢 New Campus News: vavavavava', 'campus_news.php?id=20', 'campus_news', 0, '2025-11-29 18:41:48'),
(14, '202311442', '📢 New Campus News: vavavavava', 'campus_news.php?id=20', 'campus_news', 1, '2025-11-29 18:41:48'),
(15, '202311443', '📢 New Campus News: vavavavava', 'campus_news.php?id=20', 'campus_news', 0, '2025-11-29 18:41:48'),
(16, '202311444', '📢 New Campus News: vavavavava', 'campus_news.php?id=20', 'campus_news', 1, '2025-11-29 18:41:48'),
(17, '20201123', '📢 New Campus News: vavavavava', 'campus_news.php?id=20', 'campus_news', 1, '2025-11-29 18:41:48'),
(18, '20051303', '📢 New Campus News: vavavavava', 'campus_news.php?id=20', 'campus_news', 1, '2025-11-29 18:41:48'),
(19, '200922331', '📢 New Campus News: vavavavava', 'campus_news.php?id=20', 'campus_news', 1, '2025-11-29 18:41:48'),
(20, '202310009', '📢 New Campus News: vavavavava', 'campus_news.php?id=20', 'campus_news', 1, '2025-11-29 18:41:48'),
(21, '20062010', '📢 New Campus News: qweqwewqeq', 'campus_news.php?id=21', 'campus_news', 1, '2025-11-29 19:09:21'),
(22, '20062011', '📢 New Campus News: qweqwewqeq', 'campus_news.php?id=21', 'campus_news', 0, '2025-11-29 19:09:21'),
(23, '202311442', '📢 New Campus News: qweqwewqeq', 'campus_news.php?id=21', 'campus_news', 1, '2025-11-29 19:09:21'),
(24, '202311443', '📢 New Campus News: qweqwewqeq', 'campus_news.php?id=21', 'campus_news', 0, '2025-11-29 19:09:21'),
(25, '202311444', '📢 New Campus News: qweqwewqeq', 'campus_news.php?id=21', 'campus_news', 1, '2025-11-29 19:09:21'),
(26, '20201123', '📢 New Campus News: qweqwewqeq', 'campus_news.php?id=21', 'campus_news', 1, '2025-11-29 19:09:21'),
(27, '20051303', '📢 New Campus News: qweqwewqeq', 'campus_news.php?id=21', 'campus_news', 1, '2025-11-29 19:09:21'),
(28, '200922331', '📢 New Campus News: qweqwewqeq', 'campus_news.php?id=21', 'campus_news', 1, '2025-11-29 19:09:21'),
(29, '202310009', '📢 New Campus News: qweqwewqeq', 'campus_news.php?id=21', 'campus_news', 1, '2025-11-29 19:09:21'),
(30, '20062010', '📢 New Campus News: fFfFf', 'campus_news.php?id=22', 'campus_news', 1, '2025-11-29 19:24:12'),
(31, '20062011', '📢 New Campus News: fFfFf', 'campus_news.php?id=22', 'campus_news', 0, '2025-11-29 19:24:12'),
(32, '202311442', '📢 New Campus News: fFfFf', 'campus_news.php?id=22', 'campus_news', 1, '2025-11-29 19:24:12'),
(33, '202311443', '📢 New Campus News: fFfFf', 'campus_news.php?id=22', 'campus_news', 0, '2025-11-29 19:24:12'),
(34, '202311444', '📢 New Campus News: fFfFf', 'campus_news.php?id=22', 'campus_news', 1, '2025-11-29 19:24:12'),
(35, '20201123', '📢 New Campus News: fFfFf', 'campus_news.php?id=22', 'campus_news', 1, '2025-11-29 19:24:12'),
(36, '20051303', '📢 New Campus News: fFfFf', 'campus_news.php?id=22', 'campus_news', 1, '2025-11-29 19:24:12'),
(37, '200922331', '📢 New Campus News: fFfFf', 'campus_news.php?id=22', 'campus_news', 1, '2025-11-29 19:24:12'),
(38, '202310009', '📢 New Campus News: fFfFf', 'campus_news.php?id=22', 'campus_news', 1, '2025-11-29 19:24:12'),
(39, '20062010', '📢 New Campus News: 1231231', 'campus_news.php?id=23', 'campus_news', 1, '2025-11-29 19:30:01'),
(40, '20062011', '📢 New Campus News: 1231231', 'campus_news.php?id=23', 'campus_news', 0, '2025-11-29 19:30:01'),
(41, '202311442', '📢 New Campus News: 1231231', 'campus_news.php?id=23', 'campus_news', 1, '2025-11-29 19:30:01'),
(42, '202311443', '📢 New Campus News: 1231231', 'campus_news.php?id=23', 'campus_news', 0, '2025-11-29 19:30:01'),
(43, '202311444', '📢 New Campus News: 1231231', 'campus_news.php?id=23', 'campus_news', 1, '2025-11-29 19:30:01'),
(44, '20201123', '📢 New Campus News: 1231231', 'campus_news.php?id=23', 'campus_news', 1, '2025-11-29 19:30:01'),
(45, '20051303', '📢 New Campus News: 1231231', 'campus_news.php?id=23', 'campus_news', 1, '2025-11-29 19:30:01'),
(46, '200922331', '📢 New Campus News: 1231231', 'campus_news.php?id=23', 'campus_news', 1, '2025-11-29 19:30:01'),
(47, '202310009', '📢 New Campus News: 1231231', 'campus_news.php?id=23', 'campus_news', 1, '2025-11-29 19:30:01'),
(48, '20062010', '📢 New Campus News: adaseqe', 'campus_news.php?id=24', 'campus_news', 1, '2025-11-29 19:33:16'),
(49, '20062011', '📢 New Campus News: adaseqe', 'campus_news.php?id=24', 'campus_news', 0, '2025-11-29 19:33:16'),
(50, '202311442', '📢 New Campus News: adaseqe', 'campus_news.php?id=24', 'campus_news', 1, '2025-11-29 19:33:16'),
(51, '202311443', '📢 New Campus News: adaseqe', 'campus_news.php?id=24', 'campus_news', 0, '2025-11-29 19:33:16'),
(52, '202311444', '📢 New Campus News: adaseqe', 'campus_news.php?id=24', 'campus_news', 1, '2025-11-29 19:33:16'),
(53, '20201123', '📢 New Campus News: adaseqe', 'campus_news.php?id=24', 'campus_news', 1, '2025-11-29 19:33:16'),
(54, '20051303', '📢 New Campus News: adaseqe', 'campus_news.php?id=24', 'campus_news', 1, '2025-11-29 19:33:16'),
(55, '200922331', '📢 New Campus News: adaseqe', 'campus_news.php?id=24', 'campus_news', 1, '2025-11-29 19:33:16'),
(56, '202310009', '📢 New Campus News: adaseqe', 'campus_news.php?id=24', 'campus_news', 1, '2025-11-29 19:33:16'),
(57, '20201123', 'New submission from Prof. Maricel Barrameda: Why Aquascaping is good for the health', NULL, 'submission', 1, '2025-11-30 15:04:08'),
(58, '20062010', 'Your submission has been recommended to the Dean', NULL, 'general', 1, '2025-11-30 15:04:45'),
(59, '20201123', 'New submission from Prof. Maricel Barrameda: Why Aquascaping is good for the health', NULL, 'submission', 1, '2025-11-30 15:18:49'),
(60, '20062010', 'Your submission has been recommended to the Dean', NULL, 'general', 1, '2025-11-30 15:19:08'),
(61, '20062010', 'Your submission has been Approved by the Dean', NULL, 'general', 1, '2025-11-30 15:39:57'),
(62, '20201123', 'New submission from Prof. Maricel Barrameda: Why Aquascaping is good for the health', NULL, 'submission', 1, '2025-11-30 15:40:58'),
(63, '20062010', 'Your submission has been recommended to the Dean', NULL, 'general', 1, '2025-11-30 15:41:20'),
(64, '20062010', 'Your submission has been Approved by the Dean', NULL, 'general', 1, '2025-11-30 15:41:45'),
(65, '20201123', 'New submission from Prof. Maricel Barrameda: qweqweqweqw', NULL, 'submission', 1, '2025-11-30 15:42:37'),
(66, '20062010', 'Your submission has been recommended to the Dean', NULL, 'general', 1, '2025-11-30 15:42:52'),
(67, '20062010', 'Your submission has been Rejected by the Dean', NULL, 'general', 1, '2025-11-30 15:43:19'),
(68, '20201123', 'New submission from Prof. Maricel Barrameda: qweqweqw', NULL, 'submission', 1, '2025-11-30 15:45:53'),
(69, '20062010', 'Your submission has been returned for revision', NULL, 'general', 1, '2025-11-30 15:46:11'),
(70, '20201123', 'New submission from Prof. Maricel Barrameda: Revision: qweqweqw', NULL, 'submission', 1, '2025-11-30 15:46:45'),
(71, '20062010', 'Your submission has been recommended to the Dean', NULL, 'general', 1, '2025-11-30 15:46:56'),
(72, '20062010', 'Your submission has been Returned for Revision by the Dean', NULL, 'general', 1, '2025-11-30 15:47:22'),
(73, '20201123', 'New submission from Prof. Maricel Barrameda: qeqweqw', NULL, 'submission', 1, '2025-11-30 15:54:39'),
(74, '20062010', 'Your submission has been recommended to the Dean', NULL, 'general', 1, '2025-11-30 15:54:52'),
(75, '20062010', 'Your submission has been Approved by the Dean', NULL, 'general', 1, '2025-11-30 15:55:18'),
(76, '20201123', 'New submission from Prof. Maricel Barrameda: Why Aquascaping is good for the health', NULL, 'submission', 1, '2025-11-30 16:05:38'),
(77, '20062010', 'Your submission has been returned for revision', NULL, 'general', 1, '2025-11-30 16:06:05'),
(78, '20201123', 'New submission from Prof. Maricel Barrameda: Revision: Why Aquascaping is good for the health', NULL, 'submission', 1, '2025-11-30 16:07:01'),
(79, '20062010', 'Your submission has been recommended to the Dean', NULL, 'general', 1, '2025-11-30 16:07:24'),
(80, '20062010', 'Your submission has been Approved by the Dean', NULL, 'general', 1, '2025-11-30 16:07:44'),
(81, '20201123', 'New submission from Prof. Maricel Barrameda: kakakakaka', NULL, 'submission', 1, '2025-11-30 16:08:51'),
(82, '20062010', 'Your submission has been recommended to the Dean', NULL, 'general', 1, '2025-11-30 16:09:09'),
(83, '20062010', 'Your submission has been Rejected by the Dean', NULL, 'general', 1, '2025-11-30 16:09:29'),
(84, '20201123', 'New submission from Prof. Maricel Barrameda: avvavavavav', NULL, 'submission', 1, '2025-11-30 16:20:36'),
(85, '20062010', 'Your submission has been recommended to the Dean', NULL, 'general', 1, '2025-11-30 16:21:00'),
(86, '20062010', 'Your submission has been Returned for Revision by the Dean', NULL, 'general', 1, '2025-11-30 16:21:18'),
(87, '20201123', 'New submission from Prof. Maricel Barrameda: Revision: avvavavavav', NULL, 'submission', 1, '2025-11-30 16:21:46'),
(88, '20062010', 'Your submission has been recommended to the Dean', NULL, 'general', 1, '2025-11-30 16:22:07'),
(89, '20062010', 'Your submission has been Approved by the Dean', NULL, 'general', 1, '2025-11-30 16:22:29'),
(90, '20062010', 'Your submission has been Approved by the Dean', NULL, 'general', 1, '2025-11-30 16:28:56'),
(91, '20201123', 'New submission from Prof. Maricel Barrameda: asdasd', NULL, 'submission', 1, '2025-11-30 16:30:16'),
(92, '20062010', 'Your submission has been returned for revision', NULL, 'general', 1, '2025-11-30 16:30:35'),
(93, '20201123', 'New submission from Prof. Maricel Barrameda: Revision: asdasd', NULL, 'submission', 1, '2025-11-30 16:31:08'),
(94, '20062010', 'Your submission has been recommended to the Dean', NULL, 'general', 1, '2025-11-30 16:31:40'),
(95, '20062010', 'Your submission has been Approved by the Dean', NULL, 'general', 1, '2025-11-30 16:32:41'),
(96, '20201123', 'New submission from Prof. Maricel Barrameda: asdasdasdads', NULL, 'submission', 1, '2025-11-30 16:47:02'),
(97, '20062010', 'Your submission has been returned for revision', NULL, 'general', 1, '2025-11-30 16:47:17'),
(98, '20201123', 'Revised submission from : asdasdasdads', NULL, 'submission', 1, '2025-11-30 16:47:35'),
(99, '20062010', 'Your submission has been returned for revision', NULL, 'general', 1, '2025-11-30 16:48:08'),
(100, '20201123', 'Revised submission from : asdasdasdads', NULL, 'submission', 1, '2025-11-30 16:48:27'),
(101, '20062010', 'Your submission has been returned for revision', NULL, 'general', 1, '2025-11-30 16:49:00'),
(102, '20201123', 'Revised submission from Prof. Maricel Barrameda: asdasdasdads', NULL, 'submission', 1, '2025-11-30 16:56:41'),
(103, '20062010', 'Your submission has been recommended to the Dean', NULL, 'general', 1, '2025-11-30 16:56:54'),
(104, '20062010', 'Your submission has been Approved by the Dean', NULL, 'general', 1, '2025-11-30 16:57:21'),
(105, '20201123', 'New submission from Prof. Maricel Barrameda: Why Aquascaping is good for the health', NULL, 'submission', 1, '2025-11-30 16:58:03'),
(106, '20062010', 'Your submission has been recommended to the Dean', NULL, 'general', 1, '2025-11-30 16:58:29'),
(107, '20062010', 'Your submission has been Returned for Revision by the Dean', NULL, 'general', 1, '2025-11-30 16:58:45'),
(108, '20201123', 'Revised submission from Prof. Maricel Barrameda: Why Aquascaping is good for the health', NULL, 'submission', 1, '2025-11-30 16:59:07'),
(109, '20062010', 'Your submission has been recommended to the Dean', NULL, 'general', 1, '2025-11-30 16:59:29'),
(110, '20062010', 'Your submission has been Rejected by the Dean', NULL, 'general', 1, '2025-11-30 16:59:46'),
(111, '20201123', 'New submission from Prof. Maricel Barrameda: qweqweqw', NULL, 'submission', 0, '2025-11-30 17:03:55'),
(112, '20062010', 'Your submission has been returned for revision', NULL, 'general', 0, '2025-11-30 17:04:05'),
(113, '20201123', 'Revised submission from Prof. Maricel Barrameda: qweqweqw', NULL, 'submission', 0, '2025-11-30 17:04:14'),
(114, '20062010', 'Your submission has been recommended to the Dean', NULL, 'general', 0, '2025-11-30 17:04:23'),
(115, '20062010', 'Your submission has been Returned for Revision by the Dean', NULL, 'general', 0, '2025-11-30 17:05:25'),
(116, '20201123', 'Revised submission from Prof. Maricel Barrameda: qweqweqw', NULL, 'submission', 0, '2025-11-30 17:05:39'),
(117, '20062010', 'Your submission has been recommended to the Dean', NULL, 'general', 0, '2025-11-30 17:05:46'),
(118, '20062010', 'Your submission has been Approved by the Dean', NULL, 'general', 0, '2025-11-30 17:05:56');

-- --------------------------------------------------------

--
-- Table structure for table `submissions`
--

CREATE TABLE `submissions` (
  `id` varchar(20) NOT NULL,
  `from_id` varchar(20) NOT NULL,
  `from_name` varchar(100) NOT NULL,
  `title` varchar(255) NOT NULL,
  `type` varchar(100) NOT NULL,
  `date` date NOT NULL,
  `status` enum('Pending PC Review','Pending Dean Approval','Approved','Rejected','Returned for Revision') DEFAULT 'Pending PC Review',
  `body` text NOT NULL,
  `pc_comment` text DEFAULT NULL,
  `pc_decision` enum('Recommended','Revision','Rejected') DEFAULT NULL,
  `dean_comment` text DEFAULT NULL,
  `dean_decision` enum('Approved','Rejected','Returned for Revision') DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `submissions`
--

INSERT INTO `submissions` (`id`, `from_id`, `from_name`, `title`, `type`, `date`, `status`, `body`, `pc_comment`, `pc_decision`, `dean_comment`, `dean_decision`, `created_at`) VALUES
('SUB001', '20062010', 'Prof. Maricel Barrameda', 'Proposal for New AI Ethics Course', 'New Course Proposal', '2025-11-05', 'Approved', 'This is a detailed proposal for a new 3-unit course on AI Ethics that will cover ethical considerations in artificial intelligence development and deployment.', 'Looks good, timely update.', 'Recommended', '', 'Approved', '2025-11-28 12:59:38'),
('SUB002', '20062011', 'Dr. Felnita Tan', 'Syllabus Update for CS123', 'Syllabus Revision', '2025-11-02', 'Approved', 'Attached is the revised syllabus for CS123 Data Structures to include new topics on machine learning algorithms and updated assessment methods.', 'Recommended for approval.', 'Recommended', '', 'Approved', '2025-11-28 12:59:38'),
('SUB003', '20062010', 'Prof. Maricel Barrameda', 'Request for Research Grant Extension', 'Grant Request', '2025-10-15', 'Approved', 'Requesting a 3-month extension for Project Titan research grant due to delays in equipment procurement.', 'Valid reasons provided.', 'Recommended', 'Approved with conditions.', 'Approved', '2025-11-28 12:59:38'),
('SUB20251130174702327', '20062010', 'Prof. Maricel Barrameda', 'asdasdasdads', 'research_proposal', '2025-12-01', 'Approved', 'asdasdasdasaaaaaaaaa\ndwqww\nwqeqweqe\nqqqqqq\nzzzzzzzzzzzzzzz', 'zzzzzzzzzzzzzzzzz', 'Recommended', 'naysuuuuuuu', 'Approved', '2025-11-30 16:56:41'),
('SUB20251130175803488', '20062010', 'Prof. Maricel Barrameda', 'Why Aquascaping is good for the health', 'faculty_development', '2025-12-01', 'Rejected', 'because its pretty and good for the health', 'yesyesyes', 'Recommended', 'nope', 'Rejected', '2025-11-30 16:59:07'),
('SUB20251130180355798', '20062010', 'Prof. Maricel Barrameda', 'qweqweqw', 'faculty_development', '2025-12-01', 'Approved', 'qweqwwwwwwww\nssssssssss\nT_T', 'T_T', 'Recommended', 'naysnays', 'Approved', '2025-11-30 17:05:39');

-- --------------------------------------------------------

--
-- Table structure for table `tuition`
--

CREATE TABLE `tuition` (
  `id` int(11) NOT NULL,
  `student_id` varchar(20) NOT NULL,
  `academic_year` varchar(20) NOT NULL,
  `semester` varchar(10) NOT NULL,
  `assessment_per_unit` decimal(10,2) DEFAULT 500.00,
  `miscellaneous` decimal(10,2) DEFAULT 3500.00
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `tuition`
--

INSERT INTO `tuition` (`id`, `student_id`, `academic_year`, `semester`, `assessment_per_unit`, `miscellaneous`) VALUES
(0, '202311442', '2023-2024', '2', 500.00, 3500.00),
(0, '202311443', '2023-2024', '2', 500.00, 3500.00),
(0, '202311444', '2023-2024', '2', 500.00, 3500.00);

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` varchar(20) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('student','faculty','admin','programChair','dean') NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `course` varchar(100) DEFAULT NULL,
  `year` varchar(20) DEFAULT NULL,
  `department` varchar(100) DEFAULT NULL,
  `title` varchar(100) DEFAULT NULL,
  `college` varchar(100) DEFAULT NULL,
  `avatar` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `status` enum('Active','Inactive') DEFAULT 'Active'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `password`, `role`, `name`, `email`, `course`, `year`, `department`, `title`, `college`, `avatar`, `created_at`, `status`) VALUES
('20062010', '$2y$10$ChYelu/BfiuhZnh9kSegIeZeGqiMikn0KmzrNJdiUKTE9YCZNGV5O', 'faculty', 'Prof. Maricel Barrameda', 'maricel.barrameda@ecampus.edu', NULL, NULL, 'College of Engineering and IT', 'Professor III', NULL, 'https://placehold.co/128x128/FEE2E2/B91C1C?text=MB', '2025-11-26 14:26:02', 'Active'),
('20062011', '$2y$10$ChYelu/BfiuhZnh9kSegIeZeGqiMikn0KmzrNJdiUKTE9YCZNGV5O', 'faculty', 'Dr. Felnita Tan', 'felnita.tan@ecampus.edu', NULL, NULL, 'College of Engineering and IT', 'Professor V', NULL, 'https://placehold.co/128x128/FEE2E2/B91C1C?text=FT', '2025-11-26 14:26:02', 'Active'),
('202311442', '$2y$10$ChYelu/BfiuhZnh9kSegIeZeGqiMikn0KmzrNJdiUKTE9YCZNGV5O', 'student', 'LANZ ANTONIE AGUI', 'lanz.agui@ecampus.edu', 'BS in Information Technology', '1st Year', NULL, NULL, NULL, 'https://placehold.co/128x128/E0E7FF/4F46E5?text=LA', '2025-11-26 14:26:02', 'Active'),
('202311443', '$2y$10$ChYelu/BfiuhZnh9kSegIeZeGqiMikn0KmzrNJdiUKTE9YCZNGV5O', 'student', 'JOHN PAUL BAGON', 'john.bagon@ecampus.edu', 'BS in Computer Engineering', '2nd Year', NULL, NULL, NULL, 'https://placehold.co/128x128/E0E7FF/4F46E5?text=JB', '2025-11-26 14:26:02', 'Active'),
('202311444', '$2y$10$ChYelu/BfiuhZnh9kSegIeZeGqiMikn0KmzrNJdiUKTE9YCZNGV5O', 'student', 'JUSTIN PAOLO BALOYO', 'justin.baloyo@ecampus.edu', 'BS in Information Technology', '1st Year', NULL, NULL, NULL, 'https://placehold.co/128x128/E0E7FF/4F46E5?text=JB', '2025-11-26 18:11:49', 'Active'),
('20201123', '$2y$10$ChYelu/BfiuhZnh9kSegIeZeGqiMikn0KmzrNJdiUKTE9YCZNGV5O', 'programChair', 'Dr. Leonard Alejandro', 'leonard.alejandro@ecampus.edu', NULL, NULL, 'College of Engineering and IT', 'Program Chair', NULL, 'https://placehold.co/128x128/E0E7FF/4F46E5?text=LA', '2025-11-28 08:42:44', 'Active'),
('20051303', '$2y$10$ChYelu/BfiuhZnh9kSegIeZeGqiMikn0KmzrNJdiUKTE9YCZNGV5O', 'admin', 'Admin User', 'admin@ecampus.edu', NULL, NULL, NULL, 'Admin User', NULL, 'https://placehold.co/128x128/D1FAE5/065F46?text=AU', '2025-11-28 11:54:13', 'Active'),
('200922331', '$2y$10$ChYelu/BfiuhZnh9kSegIeZeGqiMikn0KmzrNJdiUKTE9YCZNGV5O', 'dean', 'Archie Santiago', 'archie.santiago@ecampus.edu', NULL, NULL, 'College of Engineering and IT', 'Dean', 'College of Engineering and IT', 'https://placehold.co/128x128/FFF7ED/B45309?text=AS', '2025-11-28 13:23:24', 'Active'),
('202310009', '$2y$10$/8iCyPhfasIm0h4OPEJhQO19MkoudA9PVbiVgQtbAmDswrBzF6C.u', 'student', 'Fernandez Danielle D.', 'danielle.fernandez@gmail.com', 'BS in Information and Technology', '3rd year', NULL, NULL, NULL, 'https://placehold.co/128x128/E0E7FF/4F46E5?text=Fe', '2025-11-29 07:55:16', 'Active');

-- --------------------------------------------------------

--
-- Table structure for table `weather_data`
--

CREATE TABLE `weather_data` (
  `id` int(11) NOT NULL,
  `temperature` decimal(4,1) NOT NULL,
  `condition` varchar(50) NOT NULL,
  `location` varchar(100) DEFAULT 'Manila, PH',
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `weather_data`
--

INSERT INTO `weather_data` (`id`, `temperature`, `condition`, `location`, `updated_at`) VALUES
(1, 29.0, 'Sunny', 'Manila, PH', '2025-11-28 17:10:43');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `announcements`
--
ALTER TABLE `announcements`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `audit_logs`
--
ALTER TABLE `audit_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `timestamp` (`timestamp`);

--
-- Indexes for table `campus_news`
--
ALTER TABLE `campus_news`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `courses`
--
ALTER TABLE `courses`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `course_requirements`
--
ALTER TABLE `course_requirements`
  ADD PRIMARY KEY (`id`),
  ADD KEY `course_id` (`course_id`),
  ADD KEY `required_course_id` (`required_course_id`);

--
-- Indexes for table `enrollments`
--
ALTER TABLE `enrollments`
  ADD PRIMARY KEY (`student_id`,`course_id`,`academic_year`,`semester`),
  ADD UNIQUE KEY `unique_enrollment` (`student_id`,`course_id`,`academic_year`,`semester`),
  ADD KEY `course_id` (`course_id`);

--
-- Indexes for table `grades`
--
ALTER TABLE `grades`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `messages`
--
ALTER TABLE `messages`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `submissions`
--
ALTER TABLE `submissions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `from_id` (`from_id`),
  ADD KEY `status` (`status`);

--
-- Indexes for table `weather_data`
--
ALTER TABLE `weather_data`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `audit_logs`
--
ALTER TABLE `audit_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=426;

--
-- AUTO_INCREMENT for table `campus_news`
--
ALTER TABLE `campus_news`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=25;

--
-- AUTO_INCREMENT for table `course_requirements`
--
ALTER TABLE `course_requirements`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=30;

--
-- AUTO_INCREMENT for table `grades`
--
ALTER TABLE `grades`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=280;

--
-- AUTO_INCREMENT for table `messages`
--
ALTER TABLE `messages`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=59;

--
-- AUTO_INCREMENT for table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=119;

--
-- AUTO_INCREMENT for table `weather_data`
--
ALTER TABLE `weather_data`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `course_requirements`
--
ALTER TABLE `course_requirements`
  ADD CONSTRAINT `course_requirements_ibfk_1` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`),
  ADD CONSTRAINT `course_requirements_ibfk_2` FOREIGN KEY (`required_course_id`) REFERENCES `courses` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
