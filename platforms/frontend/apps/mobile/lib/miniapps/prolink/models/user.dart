class ProLinkUser {
  final String id;
  final String firstName;
  final String lastName;
  final String headline;
  final String? location;
  final String? industry;
  final String? company;
  final String? position;
  final String? education;
  final String? summary;
  final String? avatarUrl;
  final String? bannerUrl;
  final int connections;
  final int followers;
  final bool isFollowing;
  final bool isConnected;
  final bool isHiring;
  final String? contactEmail;
  final String? phoneNumber;
  final String? website;
  final List<String> skills;
  final List<WorkExperience> workExperiences;
  final List<Education> educationHistory;
  final List<String> languages;
  final DateTime createdAt;
  final DateTime updatedAt;
  final bool isPremium;
  final String? premiumBadge;

  ProLinkUser({
    required this.id,
    required this.firstName,
    required this.lastName,
    required this.headline,
    this.location,
    this.industry,
    this.company,
    this.position,
    this.education,
    this.summary,
    this.avatarUrl,
    this.bannerUrl,
    this.connections = 0,
    this.followers = 0,
    this.isFollowing = false,
    this.isConnected = false,
    this.isHiring = false,
    this.contactEmail,
    this.phoneNumber,
    this.website,
    this.skills = const [],
    this.workExperiences = const [],
    this.educationHistory = const [],
    this.languages = const [],
    required this.createdAt,
    required this.updatedAt,
    this.isPremium = false,
    this.premiumBadge,
  });

  ProLinkUser copyWith({
    String? id,
    String? firstName,
    String? lastName,
    String? headline,
    String? location,
    String? industry,
    String? company,
    String? position,
    String? education,
    String? summary,
    String? avatarUrl,
    String? bannerUrl,
    int? connections,
    int? followers,
    bool? isFollowing,
    bool? isConnected,
    bool? isHiring,
    String? contactEmail,
    String? phoneNumber,
    String? website,
    List<String>? skills,
    List<WorkExperience>? workExperiences,
    List<Education>? educationHistory,
    List<String>? languages,
    DateTime? createdAt,
    DateTime? updatedAt,
    bool? isPremium,
    String? premiumBadge,
  }) {
    return ProLinkUser(
      id: id ?? this.id,
      firstName: firstName ?? this.firstName,
      lastName: lastName ?? this.lastName,
      headline: headline ?? this.headline,
      location: location ?? this.location,
      industry: industry ?? this.industry,
      company: company ?? this.company,
      position: position ?? this.position,
      education: education ?? this.education,
      summary: summary ?? this.summary,
      avatarUrl: avatarUrl ?? this.avatarUrl,
      bannerUrl: bannerUrl ?? this.bannerUrl,
      connections: connections ?? this.connections,
      followers: followers ?? this.followers,
      isFollowing: isFollowing ?? this.isFollowing,
      isConnected: isConnected ?? this.isConnected,
      isHiring: isHiring ?? this.isHiring,
      contactEmail: contactEmail ?? this.contactEmail,
      phoneNumber: phoneNumber ?? this.phoneNumber,
      website: website ?? this.website,
      skills: skills ?? this.skills,
      workExperiences: workExperiences ?? this.workExperiences,
      educationHistory: educationHistory ?? this.educationHistory,
      languages: languages ?? this.languages,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      isPremium: isPremium ?? this.isPremium,
      premiumBadge: premiumBadge ?? this.premiumBadge,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'firstName': firstName,
      'lastName': lastName,
      'headline': headline,
      'location': location,
      'industry': industry,
      'company': company,
      'position': position,
      'education': education,
      'summary': summary,
      'avatarUrl': avatarUrl,
      'bannerUrl': bannerUrl,
      'connections': connections,
      'followers': followers,
      'isFollowing': isFollowing,
      'isConnected': isConnected,
      'isHiring': isHiring,
      'contactEmail': contactEmail,
      'phoneNumber': phoneNumber,
      'website': website,
      'skills': skills,
      'workExperiences': workExperiences.map((x) => x.toMap()).toList(),
      'educationHistory': educationHistory.map((x) => x.toMap()).toList(),
      'languages': languages,
      'createdAt': createdAt.millisecondsSinceEpoch,
      'updatedAt': updatedAt.millisecondsSinceEpoch,
      'isPremium': isPremium,
      'premiumBadge': premiumBadge,
    };
  }

  factory ProLinkUser.fromMap(Map<String, dynamic> map) {
    return ProLinkUser(
      id: map['id'] ?? '',
      firstName: map['firstName'] ?? '',
      lastName: map['lastName'] ?? '',
      headline: map['headline'] ?? '',
      location: map['location'],
      industry: map['industry'],
      company: map['company'],
      position: map['position'],
      education: map['education'],
      summary: map['summary'],
      avatarUrl: map['avatarUrl'],
      bannerUrl: map['bannerUrl'],
      connections: map['connections']?.toInt() ?? 0,
      followers: map['followers']?.toInt() ?? 0,
      isFollowing: map['isFollowing'] ?? false,
      isConnected: map['isConnected'] ?? false,
      isHiring: map['isHiring'] ?? false,
      contactEmail: map['contactEmail'],
      phoneNumber: map['phoneNumber'],
      website: map['website'],
      skills: List<String>.from(map['skills'] ?? []),
      workExperiences: List<WorkExperience>.from(
          (map['workExperiences'] as List?)
                  ?.map((x) => WorkExperience.fromMap(x)) ??
              []),
      educationHistory: List<Education>.from((map['educationHistory'] as List?)
              ?.map((x) => Education.fromMap(x)) ??
          []),
      languages: List<String>.from(map['languages'] ?? []),
      createdAt: DateTime.fromMillisecondsSinceEpoch(map['createdAt']),
      updatedAt: DateTime.fromMillisecondsSinceEpoch(map['updatedAt']),
      isPremium: map['isPremium'] ?? false,
      premiumBadge: map['premiumBadge'],
    );
  }

  @override
  String toString() {
    return 'ProLinkUser(id: $id, firstName: $firstName, lastName: $lastName, headline: $headline, connections: $connections)';
  }

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;

    return other is ProLinkUser &&
        other.id == id &&
        other.firstName == firstName &&
        other.lastName == lastName &&
        other.headline == headline &&
        other.connections == connections;
  }

  @override
  int get hashCode {
    return id.hashCode ^
        firstName.hashCode ^
        lastName.hashCode ^
        headline.hashCode ^
        connections.hashCode;
  }
}

class WorkExperience {
  final String id;
  final String position;
  final String company;
  final String? location;
  final String? description;
  final DateTime startDate;
  final DateTime? endDate;
  final bool isCurrent;

  WorkExperience({
    required this.id,
    required this.position,
    required this.company,
    this.location,
    this.description,
    required this.startDate,
    this.endDate,
    this.isCurrent = false,
  });

  WorkExperience copyWith({
    String? id,
    String? position,
    String? company,
    String? location,
    String? description,
    DateTime? startDate,
    DateTime? endDate,
    bool? isCurrent,
  }) {
    return WorkExperience(
      id: id ?? this.id,
      position: position ?? this.position,
      company: company ?? this.company,
      location: location ?? this.location,
      description: description ?? this.description,
      startDate: startDate ?? this.startDate,
      endDate: endDate ?? this.endDate,
      isCurrent: isCurrent ?? this.isCurrent,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'position': position,
      'company': company,
      'location': location,
      'description': description,
      'startDate': startDate.millisecondsSinceEpoch,
      'endDate': endDate?.millisecondsSinceEpoch,
      'isCurrent': isCurrent,
    };
  }

  factory WorkExperience.fromMap(Map<String, dynamic> map) {
    return WorkExperience(
      id: map['id'] ?? '',
      position: map['position'] ?? '',
      company: map['company'] ?? '',
      location: map['location'],
      description: map['description'],
      startDate: DateTime.fromMillisecondsSinceEpoch(map['startDate']),
      endDate: map['endDate'] != null
          ? DateTime.fromMillisecondsSinceEpoch(map['endDate'])
          : null,
      isCurrent: map['isCurrent'] ?? false,
    );
  }

  @override
  String toString() {
    return 'WorkExperience(id: $id, position: $position, company: $company, isCurrent: $isCurrent)';
  }

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;

    return other is WorkExperience &&
        other.id == id &&
        other.position == position &&
        other.company == company &&
        other.isCurrent == isCurrent;
  }

  @override
  int get hashCode {
    return id.hashCode ^
        position.hashCode ^
        company.hashCode ^
        isCurrent.hashCode;
  }
}

class Education {
  final String id;
  final String school;
  final String degree;
  final String? fieldOfStudy;
  final String? grade;
  final String? description;
  final DateTime startDate;
  final DateTime? endDate;

  Education({
    required this.id,
    required this.school,
    required this.degree,
    this.fieldOfStudy,
    this.grade,
    this.description,
    required this.startDate,
    this.endDate,
  });

  Education copyWith({
    String? id,
    String? school,
    String? degree,
    String? fieldOfStudy,
    String? grade,
    String? description,
    DateTime? startDate,
    DateTime? endDate,
  }) {
    return Education(
      id: id ?? this.id,
      school: school ?? this.school,
      degree: degree ?? this.degree,
      fieldOfStudy: fieldOfStudy ?? this.fieldOfStudy,
      grade: grade ?? this.grade,
      description: description ?? this.description,
      startDate: startDate ?? this.startDate,
      endDate: endDate ?? this.endDate,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'school': school,
      'degree': degree,
      'fieldOfStudy': fieldOfStudy,
      'grade': grade,
      'description': description,
      'startDate': startDate.millisecondsSinceEpoch,
      'endDate': endDate?.millisecondsSinceEpoch,
    };
  }

  factory Education.fromMap(Map<String, dynamic> map) {
    return Education(
      id: map['id'] ?? '',
      school: map['school'] ?? '',
      degree: map['degree'] ?? '',
      fieldOfStudy: map['fieldOfStudy'],
      grade: map['grade'],
      description: map['description'],
      startDate: DateTime.fromMillisecondsSinceEpoch(map['startDate']),
      endDate: map['endDate'] != null
          ? DateTime.fromMillisecondsSinceEpoch(map['endDate'])
          : null,
    );
  }

  @override
  String toString() {
    return 'Education(id: $id, school: $school, degree: $degree)';
  }

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;

    return other is Education &&
        other.id == id &&
        other.school == school &&
        other.degree == degree;
  }

  @override
  int get hashCode {
    return id.hashCode ^ school.hashCode ^ degree.hashCode;
  }
}
