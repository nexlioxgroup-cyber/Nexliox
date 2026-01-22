import 'package:flutter/material.dart';
import 'package:cached_network_image/cached_network_image.dart';

/// Nexliox image widget with caching and error handling
class NxImage extends StatelessWidget {
  final String imageUrl;
  final double? width;
  final double? height;
  final BoxFit fit;
  final BorderRadius? borderRadius;
  final bool showLoadingPlaceholder;
  final bool showErrorPlaceholder;
  final VoidCallback? onTap;

  const NxImage({
    super.key,
    required this.imageUrl,
    this.width,
    this.height,
    this.fit = BoxFit.cover,
    this.borderRadius,
    this.showLoadingPlaceholder = true,
    this.showErrorPlaceholder = true,
    this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return ClipRRect(
      borderRadius: borderRadius ?? BorderRadius.circular(8),
      child: GestureDetector(
        onTap: onTap,
        child: CachedNetworkImage(
          imageUrl: imageUrl,
          width: width,
          height: height,
          fit: fit,
          placeholder: (context, url) => showLoadingPlaceholder
              ? _buildPlaceholder(isLoading: true)
              : const SizedBox(),
          errorWidget: (context, url, error) =>
              showErrorPlaceholder ? _buildErrorWidget() : const SizedBox(),
          cacheKey: imageUrl,
        ),
      ),
    );
  }

  Widget _buildPlaceholder({required bool isLoading}) {
    return Container(
      width: width,
      height: height,
      color: Colors.grey[200],
      child: Center(
        child: SizedBox(
          width: 40,
          height: 40,
          child: CircularProgressIndicator(
            strokeWidth: 2,
            valueColor: AlwaysStoppedAnimation<Color>(Colors.grey[400]!),
          ),
        ),
      ),
    );
  }

  Widget _buildErrorWidget() {
    return Container(
      width: width,
      height: height,
      color: Colors.grey[200],
      child: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.image_not_supported, color: Colors.grey[400], size: 40),
            const SizedBox(height: 8),
            Text('Image unavailable',
                style: TextStyle(color: Colors.grey[500], fontSize: 12)),
          ],
        ),
      ),
    );
  }
}

/// Avatar widget for user profiles
class NxAvatar extends StatelessWidget {
  final String? imageUrl;
  final String? initials;
  final double size;
  final Color? backgroundColor;
  final VoidCallback? onTap;
  final bool showBorder;

  const NxAvatar({
    super.key,
    this.imageUrl,
    this.initials,
    this.size = 48,
    this.backgroundColor,
    this.onTap,
    this.showBorder = true,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return GestureDetector(
      onTap: onTap,
      child: Container(
        width: size,
        height: size,
        decoration: BoxDecoration(
          shape: BoxShape.circle,
          border: showBorder
              ? Border.all(
                  color: theme.primaryColor.withValues(alpha: 0.3), width: 2)
              : null,
        ),
        child: ClipOval(
          child: imageUrl != null && imageUrl!.isNotEmpty
              ? CachedNetworkImage(
                  imageUrl: imageUrl!,
                  fit: BoxFit.cover,
                  placeholder: (context, url) => _buildPlaceholder(),
                  errorWidget: (context, url, error) => _buildInitials(theme),
                )
              : _buildInitials(theme),
        ),
      ),
    );
  }

  Widget _buildPlaceholder() {
    return Container(
      color: Colors.grey[200],
      child: Center(
        child: SizedBox(
          width: size / 2,
          height: size / 2,
          child: CircularProgressIndicator(
            strokeWidth: 1,
            valueColor: AlwaysStoppedAnimation<Color>(Colors.grey[400]!),
          ),
        ),
      ),
    );
  }

  Widget _buildInitials(ThemeData theme) {
    return Container(
      color: backgroundColor ?? theme.primaryColor.withValues(alpha: 0.2),
      child: Center(
        child: Text(
          initials ?? '?',
          style: TextStyle(
            fontSize: size / 2.5,
            fontWeight: FontWeight.w600,
            color: backgroundColor == null ? theme.primaryColor : Colors.white,
          ),
        ),
      ),
    );
  }
}

/// Network image with zoom capability
class NxZoomableImage extends StatefulWidget {
  final String imageUrl;
  final double maxZoom;
  final bool showDownloadButton;

  const NxZoomableImage({
    super.key,
    required this.imageUrl,
    this.maxZoom = 3.0,
    this.showDownloadButton = true,
  });

  @override
  State<NxZoomableImage> createState() => _NxZoomableImageState();
}

class _NxZoomableImageState extends State<NxZoomableImage> {
  late TransformationController _transformationController;

  @override
  void initState() {
    super.initState();
    _transformationController = TransformationController();
  }

  @override
  void dispose() {
    _transformationController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Stack(
      children: [
        InteractiveViewer(
          transformationController: _transformationController,
          maxScale: widget.maxZoom,
          child: NxImage(imageUrl: widget.imageUrl),
        ),
        if (widget.showDownloadButton)
          Positioned(
            bottom: 16,
            right: 16,
            child: FloatingActionButton(
              mini: true,
              child: const Icon(Icons.download),
              onPressed: () {
                // TODO: Implement image download
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(
                      content: Text('Download functionality coming soon')),
                );
              },
            ),
          ),
      ],
    );
  }
}
