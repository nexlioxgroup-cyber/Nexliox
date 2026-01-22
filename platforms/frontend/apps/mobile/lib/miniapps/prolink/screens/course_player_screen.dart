// Course Player Screen
// FR-PRO1.38 - Course Player Screen
import 'package:flutter/material.dart';

class ProLinkCoursePlayerScreen extends StatefulWidget {
  const ProLinkCoursePlayerScreen({super.key});

  @override
  State<ProLinkCoursePlayerScreen> createState() =>
      _ProLinkCoursePlayerScreenState();
}

class _ProLinkCoursePlayerScreenState extends State<ProLinkCoursePlayerScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Course Player')),
      body: const Center(child: Text('ProLink Course Player Screen')),
    );
  }
}
