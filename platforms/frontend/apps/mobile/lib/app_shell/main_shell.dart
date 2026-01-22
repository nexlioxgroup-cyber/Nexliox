// Main shell for the Mobile Super App
import 'package:flutter/material.dart';
import 'topbar.dart';
import 'sidebar.dart';

// Import all miniapps main screens
// Import all miniapps main screens
import 'package:nexliox_mobile/miniapps/quickcast/screens/home_screen.dart'
    as quick_cast;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/home_screen.dart'
    as hive_sphere;
import 'package:nexliox_mobile/miniapps/pixora/screens/home_screen.dart'
    as pixora;
// Import PingLo main screen
import 'package:nexliox_mobile/miniapps/pinglo/screens/chats_list_screen.dart'
    as ping_lo;
import 'package:nexliox_mobile/miniapps/prolink/screens/home_screen.dart'
    as pro_link;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_home_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/nexmart/screens/home_screen.dart'
    as nex_mart;
import 'package:nexliox_mobile/miniapps/streamsphere/screens/home_screen.dart'
    as stream_sphere;
// Import VisionDesk main screen
import 'package:nexliox_mobile/miniapps/visiondesk/screens/dashboard_screen.dart'
    as vision_desk;

class MainShell extends StatefulWidget {
  const MainShell({super.key});

  @override
  State<MainShell> createState() => _MainShellState();
}

class _MainShellState extends State<MainShell> {
  int _selectedIndex = 0;

  final List<Widget> _miniAppScreens = [
    const quick_cast.QuickCastHomeScreen(),
    const hive_sphere.HiveSphereHomeScreen(),
    const pixora.PixoraHomeScreen(),
    const ping_lo.PingloChatsListScreen(),
    const pro_link.ProLinkHomeScreen(),
    const questora.QuestoraHomeScreen(),
    const nex_mart.NexMartHomeScreen(),
    const stream_sphere.StreamSphereHomeScreen(),
    const vision_desk.VisionDeskDashboardScreen(),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: const TopBar(),
      body: _miniAppScreens[_selectedIndex],
      drawer: const SideBar(),
      bottomNavigationBar: NavigationBar(
        destinations: const [
          NavigationDestination(icon: Icon(Icons.chat), label: 'QuickCast'),
          NavigationDestination(icon: Icon(Icons.forum), label: 'HiveSphere'),
          NavigationDestination(icon: Icon(Icons.camera_alt), label: 'Pixora'),
          NavigationDestination(icon: Icon(Icons.message), label: 'PingLo'),
          NavigationDestination(icon: Icon(Icons.business), label: 'ProLink'),
          NavigationDestination(
              icon: Icon(Icons.question_answer), label: 'Questora'),
          NavigationDestination(
              icon: Icon(Icons.shopping_bag), label: 'NexMart'),
          NavigationDestination(
              icon: Icon(Icons.play_circle), label: 'StreamSphere'),
          NavigationDestination(
              icon: Icon(Icons.design_services), label: 'VisionDesk'),
        ],
        selectedIndex: _selectedIndex,
        onDestinationSelected: (int index) {
          setState(() {
            _selectedIndex = index;
          });
        },
      ),
    );
  }
}
