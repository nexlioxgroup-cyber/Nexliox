import 'package:flutter/material.dart';

/// Loading indicator widget with multiple styles
class NxLoading extends StatelessWidget {
  final NxLoadingType type;
  final double size;
  final Color? color;
  final String? label;

  const NxLoading({
    super.key,
    this.type = NxLoadingType.circular,
    this.size = 40,
    this.color,
    this.label,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final finalColor = color ?? theme.primaryColor;

    Widget loadingWidget;

    switch (type) {
      case NxLoadingType.circular:
        loadingWidget = CircularProgressIndicator(
          valueColor: AlwaysStoppedAnimation<Color>(finalColor),
          strokeWidth: size / 10,
        );
        break;
      case NxLoadingType.linear:
        loadingWidget = LinearProgressIndicator(
          valueColor: AlwaysStoppedAnimation<Color>(finalColor),
          minHeight: size / 10,
        );
        break;
      case NxLoadingType.dots:
        loadingWidget = _DotLoadingWidget(color: finalColor, size: size);
        break;
      case NxLoadingType.shimmer:
        loadingWidget = _ShimmerWidget(size: size);
        break;
    }

    return Column(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        SizedBox(width: size, height: size, child: loadingWidget),
        if (label != null) ...[
          const SizedBox(height: 12),
          Text(label!,
              style: const TextStyle(fontSize: 14, color: Colors.grey)),
        ],
      ],
    );
  }
}

/// Loading spinner in full screen overlay
class NxLoadingOverlay extends StatelessWidget {
  final bool isVisible;
  final Widget child;
  final String? message;

  const NxLoadingOverlay({
    super.key,
    required this.isVisible,
    required this.child,
    this.message,
  });

  @override
  Widget build(BuildContext context) {
    return Stack(
      children: [
        child,
        if (isVisible)
          Container(
            color: Colors.black26,
            child: Center(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const NxLoading(),
                  if (message != null) ...[
                    const SizedBox(height: 16),
                    Text(
                      message!,
                      style: const TextStyle(color: Colors.white, fontSize: 14),
                      textAlign: TextAlign.center,
                    ),
                  ],
                ],
              ),
            ),
          ),
      ],
    );
  }
}

class _DotLoadingWidget extends StatefulWidget {
  final Color color;
  final double size;

  const _DotLoadingWidget({
    required this.color,
    required this.size,
  });

  @override
  State<_DotLoadingWidget> createState() => _DotLoadingWidgetState();
}

class _DotLoadingWidgetState extends State<_DotLoadingWidget>
    with TickerProviderStateMixin {
  late AnimationController _controller;
  late List<Animation<double>> _animations;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
        duration: const Duration(milliseconds: 1200), vsync: this)
      ..repeat();

    _animations = List.generate(
      3,
      (index) => Tween<double>(begin: 0, end: 1).animate(
        CurvedAnimation(
          parent: _controller,
          curve: Interval(index * 0.2, 1, curve: Curves.easeInOut),
        ),
      ),
    );
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final dotSize = widget.size / 3;

    return Row(
      mainAxisSize: MainAxisSize.min,
      mainAxisAlignment: MainAxisAlignment.center,
      children: List.generate(
        3,
        (index) => ScaleTransition(
          scale: _animations[index],
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 4),
            child: Container(
              width: dotSize,
              height: dotSize,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: widget.color,
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _ShimmerWidget extends StatefulWidget {
  final double size;

  const _ShimmerWidget({required this.size});

  @override
  State<_ShimmerWidget> createState() => _ShimmerWidgetState();
}

class _ShimmerWidgetState extends State<_ShimmerWidget>
    with TickerProviderStateMixin {
  late AnimationController _controller;

  @override
  void initState() {
    super.initState();
    _controller =
        AnimationController(duration: const Duration(seconds: 2), vsync: this)
          ..repeat();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: _controller,
      builder: (context, child) {
        return Container(
          width: widget.size,
          height: widget.size,
          decoration: BoxDecoration(
            shape: BoxShape.circle,
            gradient: LinearGradient(
              begin: Alignment(-1.0 - _controller.value * 2, 0),
              end: Alignment(1.0 - _controller.value * 2, 0),
              colors: [
                Colors.grey[300]!,
                Colors.grey[100]!,
                Colors.grey[300]!,
              ],
            ),
          ),
        );
      },
    );
  }
}

enum NxLoadingType { circular, linear, dots, shimmer }
