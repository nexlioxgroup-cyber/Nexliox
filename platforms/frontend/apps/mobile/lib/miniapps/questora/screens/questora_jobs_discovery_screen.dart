import 'package:flutter/material.dart';

class QuestoraJobsDiscoveryScreen extends StatelessWidget {
  const QuestoraJobsDiscoveryScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Jobs'),
        centerTitle: true,
        actions: [
          IconButton(
            onPressed: () {
              // Filter jobs
            },
            icon: const Icon(Icons.filter_list),
          ),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            TextField(
              decoration: InputDecoration(
                hintText: 'Search jobs...',
                prefixIcon: const Icon(Icons.search),
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(25),
                ),
              ),
            ),
            const SizedBox(height: 16),
            SizedBox(
              height: 40,
              child: ListView(
                scrollDirection: Axis.horizontal,
                children: [
                  FilterChip(
                    label: const Text('All'),
                    selected: true,
                    onSelected: (bool selected) {},
                  ),
                  const SizedBox(width: 8),
                  FilterChip(
                    label: const Text('Full-time'),
                    selected: false,
                    onSelected: (bool selected) {},
                  ),
                  const SizedBox(width: 8),
                  FilterChip(
                    label: const Text('Part-time'),
                    selected: false,
                    onSelected: (bool selected) {},
                  ),
                  const SizedBox(width: 8),
                  FilterChip(
                    label: const Text('Remote'),
                    selected: false,
                    onSelected: (bool selected) {},
                  ),
                  const SizedBox(width: 8),
                  FilterChip(
                    label: const Text('Contract'),
                    selected: false,
                    onSelected: (bool selected) {},
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            const Text(
              'Recommended Jobs',
              style: TextStyle(
                fontSize: 20,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 16),
            Expanded(
              child: ListView.builder(
                itemCount: 5,
                itemBuilder: (context, index) {
                  return Card(
                    child: Padding(
                      padding: const EdgeInsets.all(16.0),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              CircleAvatar(
                                backgroundColor: Colors.blue[100],
                                child: const Icon(
                                  Icons.work,
                                  color: Colors.blue,
                                ),
                              ),
                              const SizedBox(width: 12),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    const Text(
                                      'Senior Flutter Developer',
                                      style: TextStyle(
                                        fontSize: 16,
                                        fontWeight: FontWeight.bold,
                                      ),
                                    ),
                                    Text(
                                      'Tech Company $index',
                                      style: TextStyle(
                                        color: Colors.grey[600],
                                      ),
                                    ),
                                    const SizedBox(height: 4),
                                    const Text(
                                      '₹15L - ₹25L • Bangalore',
                                      style: TextStyle(
                                        fontSize: 12,
                                        color: Colors.green,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 12),
                          Text(
                            'We are looking for an experienced Flutter developer with knowledge of state management and backend integration.',
                            style: TextStyle(
                              color: Colors.grey[700],
                            ),
                          ),
                          const SizedBox(height: 12),
                          Row(
                            children: [
                              const Icon(Icons.access_time,
                                  size: 16, color: Colors.grey),
                              const SizedBox(width: 4),
                              const Text('Posted 2 days ago',
                                  style: TextStyle(fontSize: 12)),
                              const Spacer(),
                              ElevatedButton(
                                onPressed: () {
                                  // Apply for job
                                },
                                child: const Text('Apply'),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                  );
                },
              ),
            ),
          ],
        ),
      ),
    );
  }
}
