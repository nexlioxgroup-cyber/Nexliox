import 'package:flutter/material.dart';

/// Search bar widget with suggestions
class NxSearchBar extends StatefulWidget {
  final Function(String) onSearch;
  final Function(String)? onChanged;
  final List<String>? suggestions;
  final String? hintText;
  final bool showFilterButton;
  final VoidCallback? onFilterPressed;

  const NxSearchBar({
    super.key,
    required this.onSearch,
    this.onChanged,
    this.suggestions,
    this.hintText,
    this.showFilterButton = true,
    this.onFilterPressed,
  });

  @override
  State<NxSearchBar> createState() => _NxSearchBarState();
}

class _NxSearchBarState extends State<NxSearchBar> {
  late TextEditingController _controller;
  late FocusNode _focusNode;
  List<String> _filteredSuggestions = [];

  @override
  void initState() {
    super.initState();
    _controller = TextEditingController();
    _focusNode = FocusNode();
  }

  @override
  void dispose() {
    _controller.dispose();
    _focusNode.dispose();
    super.dispose();
  }

  void _filterSuggestions(String query) {
    if (widget.suggestions == null) return;

    setState(() {
      if (query.isEmpty) {
        _filteredSuggestions = [];
      } else {
        _filteredSuggestions = widget.suggestions!
            .where((s) => s.toLowerCase().contains(query.toLowerCase()))
            .toList();
      }
    });

    widget.onChanged?.call(query);
  }

  void _selectSuggestion(String suggestion) {
    _controller.text = suggestion;
    _filteredSuggestions = [];
    widget.onSearch(suggestion);
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Column(
      children: [
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
          decoration: BoxDecoration(
            color: Colors.grey[100],
            borderRadius: BorderRadius.circular(24),
            border: _focusNode.hasFocus
                ? Border.all(color: theme.primaryColor, width: 2)
                : Border.all(color: Colors.grey[300]!, width: 1),
          ),
          child: Row(
            children: [
              const Icon(Icons.search, color: Colors.grey),
              const SizedBox(width: 8),
              Expanded(
                child: TextField(
                  controller: _controller,
                  focusNode: _focusNode,
                  decoration: InputDecoration(
                    hintText: widget.hintText ?? 'Search...',
                    hintStyle: TextStyle(color: Colors.grey[400]),
                    border: InputBorder.none,
                    isDense: true,
                    contentPadding: EdgeInsets.zero,
                  ),
                  onChanged: _filterSuggestions,
                  onSubmitted: widget.onSearch,
                ),
              ),
              if (_controller.text.isNotEmpty)
                GestureDetector(
                  onTap: () {
                    _controller.clear();
                    _filteredSuggestions = [];
                    setState(() {});
                  },
                  child: Icon(Icons.clear, color: Colors.grey[400]),
                ),
              if (widget.showFilterButton) ...[
                const SizedBox(width: 8),
                GestureDetector(
                  onTap: widget.onFilterPressed,
                  child: Icon(Icons.tune, color: theme.primaryColor),
                ),
              ],
            ],
          ),
        ),
        if (_filteredSuggestions.isNotEmpty)
          Container(
            margin: const EdgeInsets.only(top: 8),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(8),
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withValues(alpha: 0.1),
                  blurRadius: 4,
                  offset: const Offset(0, 2),
                ),
              ],
            ),
            child: Column(
              children: _filteredSuggestions
                  .map(
                    (suggestion) => InkWell(
                      onTap: () => _selectSuggestion(suggestion),
                      child: Padding(
                        padding: const EdgeInsets.symmetric(
                            horizontal: 16, vertical: 12),
                        child: Row(
                          children: [
                            const Icon(Icons.history,
                                size: 16, color: Colors.grey),
                            const SizedBox(width: 12),
                            Expanded(
                                child: Text(suggestion,
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis)),
                          ],
                        ),
                      ),
                    ),
                  )
                  .toList(),
            ),
          ),
      ],
    );
  }
}

/// Badge widget for notifications and labels
class NxBadge extends StatelessWidget {
  final int count;
  final Color? backgroundColor;
  final Color? textColor;
  final double size;

  const NxBadge({
    super.key,
    required this.count,
    this.backgroundColor,
    this.textColor,
    this.size = 24,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    if (count == 0) return const SizedBox();

    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        shape: BoxShape.circle,
        color: backgroundColor ?? theme.primaryColor,
      ),
      child: Center(
        child: Text(
          count > 99 ? '99+' : count.toString(),
          style: TextStyle(
            color: textColor ?? Colors.white,
            fontSize: size / 2.5,
            fontWeight: FontWeight.bold,
          ),
          textAlign: TextAlign.center,
        ),
      ),
    );
  }
}

/// Chip widget for tags and filters
class NxChip extends StatelessWidget {
  final String label;
  final VoidCallback? onTap;
  final VoidCallback? onRemove;
  final bool isSelected;
  final Color? backgroundColor;

  const NxChip({
    super.key,
    required this.label,
    this.onTap,
    this.onRemove,
    this.isSelected = false,
    this.backgroundColor,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
        decoration: BoxDecoration(
          color: isSelected
              ? (backgroundColor ?? theme.primaryColor)
              : Colors.grey[200],
          borderRadius: BorderRadius.circular(16),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(
              label,
              style: TextStyle(
                color: isSelected ? Colors.white : Colors.black87,
                fontSize: 12,
                fontWeight: FontWeight.w500,
              ),
            ),
            if (onRemove != null) ...[
              const SizedBox(width: 6),
              GestureDetector(
                onTap: onRemove,
                child: Icon(
                  Icons.close,
                  size: 14,
                  color: isSelected ? Colors.white : Colors.black54,
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}
