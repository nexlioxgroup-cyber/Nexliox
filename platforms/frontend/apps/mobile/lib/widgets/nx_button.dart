import 'package:flutter/material.dart';

/// Nexliox custom button widget with multiple variants
class NxButton extends StatefulWidget {
  final String label;
  final VoidCallback onPressed;
  final NxButtonVariant variant;
  final NxButtonSize size;
  final bool isLoading;
  final bool isDisabled;
  final IconData? prefixIcon;
  final IconData? suffixIcon;
  final double borderRadius;

  const NxButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.variant = NxButtonVariant.primary,
    this.size = NxButtonSize.medium,
    this.isLoading = false,
    this.isDisabled = false,
    this.prefixIcon,
    this.suffixIcon,
    this.borderRadius = 8,
  });

  @override
  State<NxButton> createState() => _NxButtonState();
}

class _NxButtonState extends State<NxButton>
    with SingleTickerProviderStateMixin {
  late AnimationController _animationController;

  @override
  void initState() {
    super.initState();
    _animationController = AnimationController(
      duration: const Duration(milliseconds: 300),
      vsync: this,
    );
  }

  @override
  void dispose() {
    _animationController.dispose();
    super.dispose();
  }

  void _onPressed() {
    if (!widget.isDisabled && !widget.isLoading) {
      _animationController.forward().then((_) {
        _animationController.reverse();
      });
      widget.onPressed();
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final size = _getButtonSize(widget.size);
    final colors = _getButtonColors(widget.variant, theme);

    return AnimatedBuilder(
      animation: _animationController,
      builder: (context, child) {
        return Transform.scale(
          scale: 1.0 - (_animationController.value * 0.05),
          child: Container(
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(widget.borderRadius),
              boxShadow: widget.isDisabled
                  ? []
                  : [
                      BoxShadow(
                        color: colors['primary']!.withValues(alpha: 0.3),
                        blurRadius: 8,
                        offset: const Offset(0, 4),
                      ),
                    ],
            ),
            child: Material(
              borderRadius: BorderRadius.circular(widget.borderRadius),
              color: colors['primary'],
              child: InkWell(
                onTap: _onPressed,
                borderRadius: BorderRadius.circular(widget.borderRadius),
                child: Padding(
                  padding: size['padding'] as EdgeInsets,
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      if (widget.prefixIcon != null && !widget.isLoading) ...[
                        Icon(widget.prefixIcon,
                            color: colors['text'], size: size['iconSize']),
                        const SizedBox(width: 8),
                      ],
                      if (widget.isLoading)
                        SizedBox(
                          width: size['iconSize'] as double,
                          height: size['iconSize'] as double,
                          child: CircularProgressIndicator(
                            strokeWidth: 2,
                            valueColor:
                                AlwaysStoppedAnimation<Color>(colors['text']!),
                          ),
                        ),
                      if (widget.isLoading) const SizedBox(width: 8),
                      Text(
                        widget.label,
                        style: TextStyle(
                          color: colors['text'],
                          fontSize: size['fontSize'] as double,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                      if (widget.suffixIcon != null && !widget.isLoading) ...[
                        const SizedBox(width: 8),
                        Icon(widget.suffixIcon,
                            color: colors['text'], size: size['iconSize']),
                      ],
                    ],
                  ),
                ),
              ),
            ),
          ),
        );
      },
    );
  }

  Map<String, dynamic> _getButtonSize(NxButtonSize size) {
    switch (size) {
      case NxButtonSize.small:
        return {
          'padding': const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
          'fontSize': 12.0,
          'iconSize': 16.0,
        };
      case NxButtonSize.medium:
        return {
          'padding': const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
          'fontSize': 14.0,
          'iconSize': 18.0,
        };
      case NxButtonSize.large:
        return {
          'padding': const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
          'fontSize': 16.0,
          'iconSize': 20.0,
        };
    }
  }

  Map<String, Color?> _getButtonColors(
      NxButtonVariant variant, ThemeData theme) {
    switch (variant) {
      case NxButtonVariant.primary:
        return {
          'primary': theme.primaryColor,
          'text': Colors.white,
        };
      case NxButtonVariant.secondary:
        return {
          'primary': theme.primaryColor.withValues(alpha: 0.1),
          'text': theme.primaryColor,
        };
      case NxButtonVariant.ghost:
        return {
          'primary': Colors.transparent,
          'text': theme.primaryColor,
        };
      case NxButtonVariant.danger:
        return {
          'primary': Colors.red,
          'text': Colors.white,
        };
      case NxButtonVariant.success:
        return {
          'primary': Colors.green,
          'text': Colors.white,
        };
    }
  }
}

enum NxButtonVariant { primary, secondary, ghost, danger, success }

enum NxButtonSize { small, medium, large }
