// Topic / Skill Page Screen
// FR-PRO1.22 - Topic / Skill Page Screen
import 'package:flutter/material.dart';

class ProLinkTopicSkillScreen extends StatefulWidget {
  const ProLinkTopicSkillScreen({super.key});

  @override
  State<ProLinkTopicSkillScreen> createState() =>
      _ProLinkTopicSkillScreenState();
}

class _ProLinkTopicSkillScreenState extends State<ProLinkTopicSkillScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Topic/Skill')),
      body: const Center(child: Text('ProLink Topic / Skill Page Screen')),
    );
  }
}
